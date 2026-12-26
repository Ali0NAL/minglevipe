import type { NextConfig } from 'next';

const config: NextConfig = {
  // Yalnızca geliştirmede: 127.0.0.1 ile localhost ayrı çerez tutar, misafiri denemeyi sağlar.
  allowedDevOrigins: ['127.0.0.1'],
  transpilePackages: [
    '@minglevipe/api',
    '@minglevipe/core',
    '@minglevipe/i18n',
    '@minglevipe/tokens',
  ],
};

export default config;
