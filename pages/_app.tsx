import { localPath, routeHref, basePath } from '../lib/hosting'
import type { AppProps } from 'next/app'
import Head from 'next/head'
import dynamic from 'next/dynamic'
import { Header, Footer } from '../components/Nav'
import { business, metaFor, serviceBy } from '../lib/site'
import '../styles/fonts.css'
import '../styles/site.css'
import '../styles/nexus.css'
import '../styles/globe.css'
import '../styles/engineering.css'

const Assistant = dynamic(
  () => import('../components/Assistant').then((m) => m.Assistant),
  { ssr: false },
)
export default function App({ Component, pageProps, router }: AppProps) {
  const path = pageProps.slug ? '/services/' + pageProps.slug : router.pathname
  const meta =
    path === '/404'
      ? {
          title: 'Page not found | Sentrobyte',
          description: 'Return to the Sentrobyte service directory.',
          image: 'hero',
        }
      : metaFor(path)
  const base = (process.env.NEXT_PUBLIC_SITE_ORIGIN || '').replace(/\/$/, '')
  const canonical = base + routeHref(path).slice(basePath.length)
  const schema = pageProps.slug
    ? {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: serviceBy(pageProps.slug)?.title,
        description: meta.description,
        provider: { '@type': 'Organization', name: business.name },
        ...(base ? { url: canonical } : {}),
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: business.name,
        slogan: business.tagline,
        ...(base ? { url: base, logo: base + business.logo } : {}),
        ...(business.address ? { address: business.address } : {}),
        ...(business.email ? { email: business.email } : {}),
      }
  return (
    <>
      <Head>
        <title>{meta.title}</title>
        <meta name="description" content={meta.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#091529" />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={business.name} />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta
          property="og:image"
          content={base + '/art/' + meta.image + '.webp'}
        />
        <meta name="twitter:card" content="summary_large_image" />
        {base && <link rel="canonical" href={canonical} />}
        {base && <meta property="og:url" content={canonical} />}
        <link rel="icon" type="image/png" href={localPath(business.favicon)} />
        {path === '/404' && <meta name="robots" content="noindex" />}
        {(path === '/' || pageProps.slug) && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
            }}
          />
        )}
      </Head>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={path} />
      <main id="main">
        <Component {...pageProps} />
      </main>
      <Footer />
      <Assistant />
    </>
  )
}

