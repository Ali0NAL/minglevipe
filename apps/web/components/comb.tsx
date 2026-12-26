'use client';

import {
  COMB_WIDTH,
  EDGE_HEIGHT,
  hangingStrips,
  SIDE_STRIPS,
  staggerDelay,
  STRIP_WIDTH,
  tornEdge,
} from '@minglevipe/tokens';
import { useState, type CSSProperties, type ReactNode } from 'react';

const LENGTH = 172;

/** İlanın alt kenarı. Boş yer azalınca aradaki koçanlar kopar, artınca yenisi açılır. */
export function Comb(props: { free: number | null; text?: string; children?: ReactNode }) {
  const free = props.free ?? 0;
  const [shown, setShown] = useState({ now: free, before: free });
  if (shown.now !== free) setShown({ now: free, before: shown.now });
  const { before } = shown;

  const strips = hangingStrips(Math.max(free, before), LENGTH);
  const height = free > 0 ? LENGTH + 4 : EDGE_HEIGHT;
  return (
    <div className={free > 0 && free <= SIDE_STRIPS ? 'hang side' : 'hang'}>
      <svg
        className="comb"
        viewBox={`0 0 ${COMB_WIDTH} ${height}`}
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={tornEdge} />
        {strips.map((strip, i) => (
          <g key={strip.slot} transform={`translate(${strip.x} 0)`}>
            <g
              className={i >= free ? 'strip torn' : i >= before ? 'strip grown' : 'strip'}
              style={{ '--delay': `${staggerDelay(i)}ms` } as CSSProperties}
            >
              <path d={strip.path} />
              {props.text && (
                <text transform={`translate(${STRIP_WIDTH / 2 - 6} 18) rotate(90)`}>
                  {props.text}
                </text>
              )}
            </g>
          </g>
        ))}
      </svg>
      {props.children && <div className="hang-text">{props.children}</div>}
    </div>
  );
}
