import { t } from '@minglevipe/i18n';
import {
  EDGE_HEIGHT,
  hangingStrips,
  staggerDelay,
  STRIP_WIDTH,
  tornEdge,
  tornSide,
  voteStripPaths,
} from '@minglevipe/tokens';
import Link from 'next/link';
import { Fragment, type CSSProperties } from 'react';
import { LandingPlaces } from '@/components/landing-places';
import { Logo, SheetTransition } from '@/components/poster';
import { RevealOnScroll } from '@/components/reveal';
import { getSession } from '@/lib/session';

const DAYS = [
  { day: '15 Ocak', name: 'Cuma', votes: 4 },
  { day: '16 Ocak', name: 'Cumartesi', votes: 7 },
  { day: '17 Ocak', name: 'Pazar', votes: 2 },
];

/** Tanıtım: ürünü, gerçek bir planın kâğıtlarıyla anlatır. */
export default async function LandingPage() {
  const signedIn = (await getSession()) !== null;
  return (
    <div className="landing">
      <SheetTransition>
        <header className="landing-top">
          <div className="inner">
            <div className="topbar">
              <Logo />
              <nav aria-label={t('nav.main')}>
                <Link href={signedIn ? '/planlarim' : '/giris'}>
                  {t(signedIn ? 'nav.plans' : 'nav.login')}
                </Link>
              </nav>
            </div>
            <h1>
              <Words text="Linki gruba at," /> <br className="wide-only" />
              <Words text="kim geliyor belli olsun." from={3} />
            </h1>
            <div className="landing-cta">
              <p>
                Minglevipe, “bir ara buluşalım”ı günü, yeri ve gelenleri belli bir plana çevirir.
              </p>
              <CreateLink signedIn={signedIn} onSheet />
            </div>
          </div>
        </header>
      </SheetTransition>
      <main>
        <LandingPlaces>
          <LandingComb length={95} className="wide-only" />
          <LandingComb length={160} className="narrow-only" />
        </LandingPlaces>
        <section className="landing-address inner" data-reveal="">
          <div className="landing-slips">
            <Slip>
              <p className="display">Deniz geliyor</p>
              <p>Halı saha maçı, 9 Ocak Cumartesi 20:00, Kadıköy</p>
            </Slip>
            <Slip back>
              <p className="display">Açık adres</p>
              <p>Yalnızca Deniz gibi “Geliyorum” diyenlere açılır.</p>
            </Slip>
          </div>
          <div className="stack">
            <h2>Kapı numarasını herkes bilmesin</h2>
            <p className="landing-text">
              Linki açan herkes yalnızca semti görür. İstersen adresi kimlerin göreceğini tek tek
              sen onaylarsın.
            </p>
          </div>
        </section>
        <section className="landing-vote" data-reveal="">
          <div className="inner">
            <div className="stack">
              <h2>Gün belli değilse grup oylar</h2>
              <p className="landing-text">
                Birkaç gün önerirsin, herkes uyanlara oy verir. Süre dolunca oylama kendiliğinden
                kapanır ve en çok oy alan gün kesinleşir. Eşitlik olursa sen seçersin.
              </p>
            </div>
            <ol className="landing-days">
              {DAYS.map(({ day, name, votes }) => (
                <li key={day}>
                  <p className="display">{day}</p>
                  <p>{name}</p>
                  <svg viewBox="0 0 225 220" fill="currentColor" aria-hidden="true">
                    <g transform="scale(1 1.86)">
                      {voteStripPaths(votes, 225, 118).map((d, i) => (
                        <path
                          key={d}
                          className="vote-strip"
                          d={d}
                          style={{ '--delay': `${i * 70}ms` } as CSSProperties}
                        />
                      ))}
                    </g>
                  </svg>
                  <p className="display">{votes} oy</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="landing-full" data-reveal="">
          <div className="inner">
            <h2>Yer kalmadıysa yedek listeye girersin</h2>
            <p className="landing-text">
              Biri vazgeçince sıradaki yedek kendiliğinden “geliyor” olur ve haber alır.
            </p>
          </div>
        </section>
        <LandingComb length={0} />
        <section className="landing-queue inner" data-reveal="">
          <ol>
            <li>
              <span className="display">1</span>
              <p>
                Sıradaki yedek.
                <br />
                İlk boşalan yer onun.
              </p>
            </li>
            <li>
              <span className="display">2</span>
              <p>
                Bir kişi daha vazgeçerse
                <br />o da gelir.
              </p>
            </li>
          </ol>
          <CreateLink signedIn={signedIn} />
        </section>
      </main>
      <div className="inner">
        <footer className="landing-foot">
          <Logo />
          <p>
            <Link href="/gizlilik">{t('nav.privacy')}</Link>
            <Link href="/kosullar">{t('nav.terms')}</Link>
          </p>
        </footer>
      </div>
      <RevealOnScroll />
    </div>
  );
}

/** Başlık kelime kelime yerine oturur. */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={word}>
      {i > 0 && ' '}
      <span className="word" style={{ '--delay': `${staggerDelay(from + i)}ms` } as CSSProperties}>
        {word}
      </span>
    </Fragment>
  ));
}

function CreateLink({ signedIn, onSheet }: { signedIn: boolean; onSheet?: boolean }) {
  return (
    <Link
      className={onSheet ? 'button on-sheet' : 'button'}
      href={signedIn ? '/yeni' : '/giris?next=%2Fyeni'}
    >
      Etkinlik oluştur
    </Link>
  );
}

function LandingComb({ length, className = '' }: { length: number; className?: string }) {
  const strips = length ? hangingStrips(3, length) : [];
  const wide = length < 120;
  return (
    <svg
      className={`comb drop ${className}`}
      viewBox={`0 0 390 ${length ? length + 2 : EDGE_HEIGHT}`}
      fill="currentColor"
      aria-hidden="true"
      data-length={length}
      style={length ? undefined : { height: 'clamp(26px, 5cqw, 72px)' }}
      preserveAspectRatio={length ? undefined : 'none'}
    >
      <path d={tornEdge} />
      {strips.map((strip, i) => (
        <g key={strip.slot} transform={`translate(${strip.x} 0)`}>
          <g className="strip" style={{ '--delay': `${i * 45}ms` } as CSSProperties}>
            <path d={strip.path} />
            <text
              transform={`translate(${STRIP_WIDTH / 2 + (wide ? 0.5 : -6)} ${wide ? 10 : 18}) rotate(90)`}
              style={{ fontSize: wide ? 13 : 18 }}
            >
              {wide ? 'Halı saha maçı' : '9 Ocak Cumartesi 20:00'}
            </text>
            {wide && (
              <text
                transform={`translate(${STRIP_WIDTH / 2 - 8} 10) rotate(90)`}
                style={{ fontSize: 6.6, fontWeight: 600 }}
              >
                9 Ocak Cumartesi 20:00, Kadıköy
              </text>
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}

function Slip({ back, children }: { back?: boolean; children: React.ReactNode }) {
  return (
    <div className={back ? 'slip back' : 'slip'}>
      <svg
        className="stub-edge"
        viewBox="0 0 10 100"
        preserveAspectRatio="none"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={tornSide(100)} />
      </svg>
      {children}
    </div>
  );
}
