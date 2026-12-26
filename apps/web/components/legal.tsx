import { t } from '@minglevipe/i18n';
import Link from 'next/link';
import type { LegalPage } from '@/content/legal';
import { Poster } from './poster';

export function Legal({ page }: { page: LegalPage }) {
  return (
    <Poster title={page.title} sheet={<p className="sheet-note">{page.updated}</p>}>
      <div className="stack legal">
        <p>{page.intro}</p>
        {page.sections.map((section) => (
          <section key={section.title} className="stack">
            <h2>{section.title}</h2>
            {section.body.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </section>
        ))}
      </div>
      <footer className="footer">
        <Link href="/gizlilik">{t('nav.privacy')}</Link>
        <Link href="/kosullar">{t('nav.terms')}</Link>
        <Link href="/hesap-sil">{t('account.delete')}</Link>
      </footer>
    </Poster>
  );
}
