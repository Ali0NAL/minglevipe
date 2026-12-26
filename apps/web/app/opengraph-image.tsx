import { t } from '@minglevipe/i18n';
import { shareImage, shareSize } from '@/lib/share-image';

export const size = shareSize;
export const contentType = 'image/png';
export const alt = t('app.name');

export default function Image() {
  return shareImage({ title: t('welcome.link.title'), line: '', free: 3 });
}
