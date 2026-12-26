import { formatEventTime } from '@minglevipe/core';
import { t } from '@minglevipe/i18n';
import type { Metadata } from 'next';
import Link from 'next/link';
import { EventInfo, EventPoster } from '@/components/event-poster';
import { CopyField } from '@/components/copy-field';
import { MemberReply } from '@/components/member-reply';
import { Poster } from '@/components/poster';
import { MemberReportButton } from '@/components/report';
import { getGuestInvite } from '@/lib/guest';
import { loadInvite } from '@/lib/invite';
import { withNext } from '@/lib/next-path';
import { getSession } from '@/lib/session';
import { ClaimGuest } from './claim-guest';
import { GuestReply, GuestReport } from './guest-reply';

type Props = PageProps<'/e/[token]'>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // Davet sayfaları aramada çıkmaz; anahtar, tıklanan sitelere adresle sızmaz.
  const base: Metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' };
  const invite = await getGuestInvite((await params).token);
  if (!invite.ok) return base;
  const { event } = invite.data;
  const description = [
    event.startsAt && formatEventTime(event.startsAt, event.timeZone),
    event.area,
    t('event.host', { name: event.hostName }),
  ]
    .filter(Boolean)
    .join(', ');
  return {
    ...base,
    title: event.title,
    description,
    openGraph: { title: event.title, description, siteName: t('app.name'), locale: 'tr_TR' },
  };
}

export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const invite = await loadInvite(token);
  if (!invite.ok) {
    const closed = invite.error === 'error.friendsOnly' && !(await getSession());
    return (
      <Poster title={t(closed ? 'event.friendsBadge' : 'page.notFound')}>
        <p role="alert">{t(invite.error)}</p>
        <Link className="button" href={closed ? withNext('/giris', `/e/${token}`) : '/'}>
          {t(closed ? 'nav.login' : 'common.home')}
        </Link>
      </Poster>
    );
  }
  const { event, viewer, editToken } = invite.data;
  const info = <EventInfo event={event} calendarHref={`/e/${token}/takvim.ics`} />;
  if (viewer === 'member') {
    return (
      <EventPoster event={event} nav="plans">
        {editToken && <ClaimGuest token={token} />}
        <MemberReply event={event} target={{ token }} />
        {info}
        {!event.isHost && (
          <MemberReportButton label={t('report.event')} type="event" id={event.id} />
        )}
      </EventPoster>
    );
  }
  return (
    <EventPoster event={event}>
      <GuestReply event={event} token={token} />
      {info}
      {editToken && (
        <section>
          <h3>{t('reply.editLinkTitle')}</h3>
          <p>{t('reply.editLink')}</p>
          <CopyField
            label={t('reply.editLinkTitle')}
            value={`${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/e/${token}/d/${editToken}`}
          />
        </section>
      )}
      <div className="stack">
        <Link className="text-button" href={withNext('/giris', `/e/${token}`)}>
          {t('reply.join')}
        </Link>
        <GuestReport token={token} />
      </div>
    </EventPoster>
  );
}
