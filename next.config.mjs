import createNextIntlPlugin from 'next-intl/plugin';
 
const withNextIntl = createNextIntlPlugin('./src/i18n.ts');
 
/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  transpilePackages: ['next-intl'],
  webpack: (config) => {
    config.optimization.moduleIds = 'named';
    config.module = {
      ...config.module,
      exprContextCritical: false,
      unknownContextCritical: false,
    };
    config.ignoreWarnings = [
      { module: /next-intl\/dist\/esm\/production\/extractor\/format\/index\.js/ },
      { message: /import\(t\)/ }
    ];
    return config;
  },
};
 
export default withNextIntl(nextConfig);
