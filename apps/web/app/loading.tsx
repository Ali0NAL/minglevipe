import { t } from '@minglevipe/i18n';
import { Poster } from '@/components/poster';

export default function Loading() {
  return (
    <Poster title={t('common.loading')}>
      <div className="stack" aria-hidden="true">
        {[120, 64, 64].map((height, i) => (
          <div key={i} className="skeleton" style={{ height }} />
        ))}
      </div>
    </Poster>
  );
}
