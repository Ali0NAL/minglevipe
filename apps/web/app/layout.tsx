import { t } from '@minglevipe/i18n';
import { dark, light, motionCssVariables, toCssVariables } from '@minglevipe/tokens';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: t('app.name'), template: `%s, ${t('app.name')}` },
  description: t('app.tagline'),
  openGraph: { siteName: t('app.name'), locale: 'tr_TR', type: 'website' },
};
export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: light.primary },
    { media: '(prefers-color-scheme: dark)', color: dark.primary },
  ],
};

const themeCss = `:root{${toCssVariables(light)};${motionCssVariables()}}@media (prefers-color-scheme:dark){:root{${toCssVariables(dark)}}}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <head>
        {['sofia-sans-extra-condensed-latin', 'sofia-sans-latin'].map((font) => (
          <link
            key={font}
            rel="preload"
            as="font"
            type="font/woff2"
            href={`/fonts/${font}.woff2`}
            crossOrigin="anonymous"
          />
        ))}
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
