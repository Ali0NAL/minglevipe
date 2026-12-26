import { t } from '@minglevipe/i18n';
import type { Metadata } from 'next';
import { Poster } from '@/components/poster';
import { StopForm } from './stop-form';

export const metadata: Metadata = {
  title: t('mailStop.title'),
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

/** Sayfayı açmak bir şeyi değiştirmez: posta tarayıcıları linkleri önceden açar. */
export default async function StopEmailsPage({ params }: PageProps<'/e-posta-kapat/[mailId]'>) {
  return (
    <Poster title={t('mailStop.title')}>
      <StopForm mailId={(await params).mailId} />
    </Poster>
  );
}
