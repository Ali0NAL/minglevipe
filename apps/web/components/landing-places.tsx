'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const PLACES = 14;
const FREE = 3;

/** Boş yer bölümü. Koçanlar önce SVG'dir; tarayıcı uygunsa yerlerini 3B kâğıtlar alır. */
export function LandingPlaces({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const [free, setFree] = useState(FREE);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const { connection } = navigator as { connection?: { saveData?: boolean } };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || connection?.saveData) return;
    let stop: (() => void) | undefined;
    let left = false;
    const canvas = document.createElement('canvas');
    canvas.className = 'paper-scene';
    canvas.setAttribute('aria-hidden', 'true');
    void (async () => {
      try {
        const { startPaperScene } = await import('./paper-scene');
        if (left || !section.current) return;
        section.current.append(canvas);
        stop = await startPaperScene({
          section: section.current,
          canvas,
          keep: FREE,
          onChange: setFree,
        });
        if (left) return stop();
        setLive(true);
      } catch {
        // WebGL yok: SVG koçanlar kalır.
        canvas.remove();
      }
    })();
    return () => {
      left = true;
      stop?.();
      canvas.remove();
    };
  }, []);

  return (
    <section ref={section} className="landing-places" data-live={live || undefined}>
      {children}
      <div className="hang-text inner">
        <div>
          <h2>
            {PLACES - free} kişi yerini aldı, <br />
            {free > 0 ? `${free} yer kaldı.` : 'yer kalmadı.'}
          </h2>
          <p className="landing-text">
            Davet edilen linke dokunur, adını yazar, “Geliyorum” der. Üye olmaz, uygulama indirmez.
          </p>
        </div>
      </div>
    </section>
  );
}
