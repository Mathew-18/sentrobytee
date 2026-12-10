import { productionHeaders } from './server/headers.mjs'
export default {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  distDir:
    process.env.NEXT_PUBLIC_PAGES_BUILD === '1' ? '.next-pages' : '.next',
  trailingSlash: process.env.NEXT_PUBLIC_PAGES_BUILD === '1',
  poweredByHeader: false,
  reactStrictMode: true,
  env: { NEXT_PUBLIC_SITE_ORIGIN: process.env.SITE_URL || '' },
  async rewrites() {
    return [
      { source: '/robots.txt', destination: '/api/seo?file=robots' },
      { source: '/sitemap.xml', destination: '/api/seo?file=sitemap' },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: Object.entries(productionHeaders)
          .filter(
            ([k]) =>
              process.env.NODE_ENV === 'production' ||
              k !== 'Content-Security-Policy',
          )
          .map(([key, value]) => ({ key, value })),
      },
    ]
  },
}
