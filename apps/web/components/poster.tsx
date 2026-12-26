import { t } from '@minglevipe/i18n';
import { titleSize } from '@minglevipe/tokens';
import Link from 'next/link';
import { ViewTransition, type CSSProperties, type ReactNode } from 'react';
import { Comb } from './comb';
import { Icon } from './icon';

export function Logo() {
  return (
    <Link className="logo" href="/">
      <Icon name="plans" size={24} />
      {t('app.name')}
    </Link>
  );
}

/** Sayfa değişince mavi kâğıt kaybolmaz: aynı kâğıt yeni yerine ve boyuna geçer. */
export function SheetTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition name="sheet" share="sheet" default="none">
      {children}
    </ViewTransition>
  );
}

export function PosterTitle({ children }: { children: string }) {
  return <h1 style={{ '--title': titleSize(children, 340, 124) } as CSSProperties}>{children}</h1>;
}

/** Bütün sayfaların kalıbı: mavi ilan kâğıdı ve içeriğin asıldığı duvar. */
export function Poster(props: {
  title: string;
  /** Üye menüsü ve seçili sayfa */
  nav?: 'plans' | 'account' | 'none';
  /** Başlığın altında, kâğıdın üstünde */
  sheet?: ReactNode;
  /** İptal edilen etkinlik */
  off?: boolean;
  /** Boş yer sayısı kadar koçan sarkar; null ise düz yırtık kenar */
  free?: number | null;
  stripText?: string;
  /** Koçanların yanındaki yazı */
  edge?: ReactNode;
  children?: ReactNode;
}) {
  const { nav = 'none' } = props;
  return (
    <div className={props.off ? 'poster sheet-off' : 'poster'}>
      <SheetTransition>
        <header className="sheet-side">
          <div className="sheet">
            <div className="topbar">
              <Logo />
              {nav !== 'none' && (
                <nav aria-label={t('nav.main')}>
                  <Link href="/planlarim" aria-current={nav === 'plans' ? 'page' : undefined}>
                    {t('nav.plans')}
                  </Link>
                  <Link href="/hesap" aria-current={nav === 'account' ? 'page' : undefined}>
                    {t('nav.account')}
                  </Link>
                </nav>
              )}
            </div>
            <PosterTitle>{props.title}</PosterTitle>
            {props.sheet}
          </div>
          <Comb free={props.free ?? null} text={props.stripText}>
            {props.edge}
          </Comb>
        </header>
      </SheetTransition>
      <main className="wall">{props.children}</main>
    </div>
  );
}
