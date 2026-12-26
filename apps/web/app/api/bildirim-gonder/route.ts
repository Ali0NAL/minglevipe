import { deliverPending } from '@minglevipe/api/delivery';
import { timingSafeEqual } from 'node:crypto';
import { createTransport } from 'nodemailer';
import { adminClient } from '@/lib/guest';

function authorized(request: Request): boolean {
  const secret = process.env.DELIVER_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const wanted = Buffer.from(`Bearer ${secret}`);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

/** Veritabanı, bekleyen bildirim varken dakikada bir çağırır (private.kick_delivery). */
export async function POST(request: Request): Promise<Response> {
  if (!authorized(request)) return new Response(null, { status: 401 });
  const { SMTP_URL, MAIL_FROM, NEXT_PUBLIC_SITE_URL } = process.env;
  if (!SMTP_URL || !MAIL_FROM || !NEXT_PUBLIC_SITE_URL) {
    throw new Error('E-posta ayarları eksik: apps/web/.env.example dosyasına bak');
  }
  const transport = createTransport(SMTP_URL);
  const result = await deliverPending(adminClient(), {
    siteUrl: NEXT_PUBLIC_SITE_URL,
    sendMail: async ({ unsubscribeUrl, ...mail }) => {
      await transport.sendMail({ ...mail, from: MAIL_FROM, list: { unsubscribe: unsubscribeUrl } });
    },
  });
  return Response.json(result);
}
