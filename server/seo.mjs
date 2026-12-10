import services from '../content/services.json' with { type: 'json' }
export const routes = [
  '/',
  '/about',
  '/privacy',
  '/terms',
  '/services',
  '/industries',
  '/technologies',
  '/projects',
  '/contact',
  ...services.map((s) => '/services/' + s.slug),
]
export function seoResponse(path, origin) {
  const root = new URL(origin).origin
  if (path === '/robots.txt')
    return new Response(
      'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ' +
        root +
        '/sitemap.xml\n',
      { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    )
  const body = routes
    .map((p) => '<url><loc>' + root + p + '</loc></url>')
    .join('')
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      body +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
