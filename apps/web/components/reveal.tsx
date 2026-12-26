'use client';

import { useEffect } from 'react';

/**
 * data-reveal taşıyan bölümler, ekranın altındaysa bekler ve görününce bir kez oynar.
 * Betik çalışmazsa ya da bölüm zaten görünüyorsa içerik olduğu gibi durur.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.setAttribute('data-reveal', 'in');
          watch.unobserve(target);
        }
      },
      { rootMargin: '0px 0px -18% 0px' },
    );
    for (const part of document.querySelectorAll('[data-reveal]')) {
      if (part.getBoundingClientRect().top < window.innerHeight) continue;
      part.setAttribute('data-reveal', 'wait');
      watch.observe(part);
    }
    return () => watch.disconnect();
  }, []);
  return null;
}
