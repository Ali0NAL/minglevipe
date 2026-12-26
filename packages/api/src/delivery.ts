// Bekleyen bildirimleri gönderir. Gizli anahtarlı istemci ister; yalnızca sunucuda kullanılır.
import { notificationDataSchema, notificationText, notificationTypeSchema } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import { z } from 'zod';
import type { Client } from './index';
import { none, run } from './run';

const deliverySchema = z.object({
  id: z.string(),
  type: notificationTypeSchema,
  data: notificationDataSchema,
  eventId: z.string().nullable(),
  isGuest: z.boolean(),
  mailId: z.string(),
  tokens: z.array(z.string()),
  email: z.string().nullable(),
});
type Delivery = z.infer<typeof deliverySchema>;

export type Mail = {
  to: string;
  subject: string;
  text: string;
  html: string;
  /** E-posta istemcisinin "listeden çık" düğmesi */
  unsubscribeUrl: string;
};
type Options = { siteUrl: string; sendMail: (mail: Mail) => Promise<void>; fetch?: typeof fetch };

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function buildMail(item: Delivery & { email: string }, siteUrl: string): Mail {
  const { title, body } = notificationText(item);
  const unsubscribeUrl = `${siteUrl}/e-posta-kapat/${item.mailId}`;
  // Misafirin davet linki veritabanında açık durmadığı için e-postaya eklenemez.
  const link = !item.isGuest && item.eventId ? `${siteUrl}/etkinlik/${item.eventId}` : null;
  const p = (html: string) => `<p style="margin:0 0 16px">${html}</p>`;
  return {
    to: item.email,
    subject: title,
    unsubscribeUrl,
    text: [body, link ?? t('mail.guestHint'), `${t('mail.stop')}: ${unsubscribeUrl}`].join('\n\n'),
    html:
      `<div style="font:16px/1.5 system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px">` +
      `<h1 style="font-size:20px;margin:0 0 16px">${escape(title)}</h1>` +
      p(escape(body)) +
      p(link ? `<a href="${link}">${t('mail.open')}</a>` : t('mail.guestHint')) +
      `<p style="margin:32px 0 0;font-size:13px"><a href="${unsubscribeUrl}">${t('mail.stop')}</a></p>` +
      `</div>`,
  };
}

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const ticketsSchema = z.object({
  data: z.array(
    z.object({
      status: z.enum(['ok', 'error']),
      details: z.object({ error: z.string().optional() }).optional(),
    }),
  ),
});

/** Gönderilemeyenler kuyrukta kalır; veritabanı artan aralıklarla en çok 5 kez yeniden verir. */
export async function deliverPending(
  admin: Client,
  options: Options,
): Promise<{ sent: number; failed: number }> {
  const claimed = await run(admin.rpc('claim_deliveries'), z.array(deliverySchema));
  if (!claimed.ok) throw new Error('Bildirim kuyruğu okunamadı');

  const done = new Set(
    claimed.data.filter((d) => d.tokens.length === 0 && !d.email).map((d) => d.id),
  );
  const skipped = done.size;
  const deadTokens: string[] = [];

  const mails = claimed.data.filter((d): d is Delivery & { email: string } => d.email !== null);
  for (const item of mails) {
    try {
      await options.sendMail(buildMail(item, options.siteUrl));
      done.add(item.id);
    } catch {
      // Sonraki denemeye kalır.
    }
  }

  const pushes = claimed.data.flatMap((d) =>
    d.tokens.map((token) => ({ id: d.id, token, item: d })),
  );
  for (let i = 0; i < pushes.length; i += 100) {
    const batch = pushes.slice(i, i + 100);
    try {
      const response = await (options.fetch ?? fetch)(EXPO_PUSH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          batch.map(({ token, item }) => ({
            to: token,
            sound: 'default',
            data: { type: item.type, eventId: item.eventId },
            ...notificationText(item),
          })),
        ),
      });
      if (!response.ok) continue;
      const tickets = ticketsSchema.parse(await response.json()).data;
      tickets.forEach((ticket, n) => {
        const push = batch[n];
        if (!push) return;
        const dead = ticket.details?.error === 'DeviceNotRegistered';
        if (dead) deadTokens.push(push.token);
        if (dead || ticket.status === 'ok') done.add(push.id);
      });
    } catch {
      // Sonraki denemeye kalır.
    }
  }

  const finished = await run(
    admin.rpc('finish_deliveries', { p_ids: [...done], p_dead_tokens: deadTokens }),
    none,
  );
  if (!finished.ok) throw new Error('Bildirim sonucu yazılamadı');
  return { sent: done.size - skipped, failed: claimed.data.length - done.size };
}
