import 'server-only';
import { COMB_WIDTH, hangingStrips, icons, light, titleSize, tornEdge } from '@minglevipe/tokens';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const shareSize = { width: 1200, height: 630 };

/** WhatsApp ve benzerlerinde linkin altında görünen resim: ilanın kendisi. */
export async function shareImage(props: { title: string; line: string; free: number | null }) {
  const font = await readFile(
    join(process.cwd(), 'assets/SofiaSansExtraCondensed_800ExtraBold.ttf'),
  );
  const scale = shareSize.width / COMB_WIDTH;
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        background: light.background,
        color: light.onPrimary,
        fontFamily: 'Sofia XC',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: 440,
          padding: '36px 56px 10px',
          background: light.primary,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40 }}>
          <svg width="38" height="38" viewBox="0 0 24 24">
            <path d={icons.plans} fill={light.onPrimary} />
          </svg>
          Minglevipe
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: titleSize(props.title, 1080, 190), lineHeight: 0.85 }}>
            {props.title}
          </div>
          <div style={{ fontSize: 62, marginTop: 26, lineHeight: 1 }}>{props.line}</div>
        </div>
      </div>
      <svg width="1200" height="190" viewBox={`0 0 ${COMB_WIDTH} ${190 / scale}`}>
        <path d={tornEdge} fill={light.primary} />
        {hangingStrips(props.free ?? 0, 56).map((strip) => (
          <path
            key={strip.slot}
            d={strip.path}
            transform={`translate(${strip.x} 0)`}
            fill={light.primary}
          />
        ))}
      </svg>
    </div>,
    { ...shareSize, fonts: [{ name: 'Sofia XC', data: font, weight: 800 }] },
  );
}
