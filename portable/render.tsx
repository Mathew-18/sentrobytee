import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { business, metaFor, serviceBy } from '../lib/site'
import { setPageRoot, localPath } from './hosting'
import { Site } from './Site'

export function renderPage(
  route: string,
  relativeRoot: string,
  publicURL: string,
) {
  setPageRoot(relativeRoot)
  const meta = metaFor(route),
    service = serviceBy(route.split('/')[2] || '')
  const pageURL = publicURL + (route === '/' ? '/' : route + '/')
  const schema = service
    ? {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: service.title,
        description: service.summary,
        provider: { '@type': 'Organization', name: business.name },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: business.name,
        slogan: business.tagline,
      }
  const content = renderToString(<Site route={route} />)
  return (
    '<!doctype html>\n' +
    renderToStaticMarkup(
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width,initial-scale=1" />
          <title>{meta.title}</title>
          <meta name="description" content={meta.description} />
          <meta name="theme-color" content="#091529" />
          <link rel="canonical" href={publicURL ? pageURL : './'} />
          <meta property="og:type" content="website" />
          <meta property="og:site_name" content={business.name} />
          <meta property="og:title" content={meta.title} />
          <meta property="og:description" content={meta.description} />
          <meta
            property="og:image"
            content={
              (publicURL || relativeRoot) + '/art/' + meta.image + '.webp'
            }
          />
          <meta name="twitter:card" content="summary_large_image" />
          <link rel="icon" href={localPath(business.favicon)} />
          <link rel="stylesheet" href={localPath('/assets/site.css')} />
          {(service || route === '/') && (
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
              }}
            />
          )}
          <script defer src={localPath('/site-config.js')} />
          <script defer src={localPath('/assets/site.js')} />
        </head>
        <body>
          <div
            id="site"
            data-route={route}
            data-root={relativeRoot}
            dangerouslySetInnerHTML={{ __html: content }}
          />
        </body>
      </html>,
    )
  )
}
