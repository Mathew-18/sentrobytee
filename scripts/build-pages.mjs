import { spawnSync } from 'node:child_process'
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { routes } from '../server/seo.mjs'

const project = fileURLToPath(new URL('../', import.meta.url))
const build = path.join(project, '.next-pages')
const dist = path.join(project, 'dist')
const output = path.join(dist, 'pages')
const base = new URL(
  process.env.SITE_URL ||
    'http://localhost:8000' + (process.env.NEXT_PUBLIC_BASE_PATH || ''),
)
if (
  !['https:', 'http:'].includes(base.protocol) ||
  base.search ||
  base.hash ||
  base.username ||
  base.password
) {
  throw new Error(
    'SITE_URL must be the public site URL including its base path, without a query, fragment or credentials.',
  )
}
const basePath = base.pathname.replace(/\/+$/, '')
if (
  process.env.NEXT_PUBLIC_BASE_PATH !== undefined &&
  basePath !== process.env.NEXT_PUBLIC_BASE_PATH.replace(/\/+$/, '')
) {
  throw new Error('NEXT_PUBLIC_BASE_PATH must match the path in SITE_URL.')
}
if (!/^(\/[A-Za-z0-9._~-]+)*$/.test(basePath))
  throw new Error('Invalid GitHub Pages base path.')
const siteUrl = base.origin + basePath
const api = process.env.NEXT_PUBLIC_API_ORIGIN || ''
if (api) {
  const url = new URL(api)
  if (
    url.origin !== api.replace(/\/$/, '') ||
    (url.protocol !== 'https:' &&
      !(
        url.protocol === 'http:' &&
        ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
      ))
  ) {
    throw new Error(
      'NEXT_PUBLIC_API_ORIGIN must be an HTTPS origin, or an HTTP localhost origin for testing.',
    )
  }
}
const result = spawnSync(
  process.execPath,
  [path.join(project, 'node_modules/next/dist/bin/next'), 'build', '--webpack'],
  {
    cwd: project,
    stdio: 'inherit',
    env: {
      ...process.env,
      SITE_URL: siteUrl,
      NEXT_PUBLIC_BASE_PATH: basePath,
      NEXT_PUBLIC_PAGES_BUILD: '1',
      NEXT_PUBLIC_API_ORIGIN: api,
    },
  },
)
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status || 1)

await mkdir(dist, { recursive: true })
const stage = await mkdtemp(path.join(dist, '.pages-export-'))
async function copyFile(source, destination) {
  const target = path.join(stage, destination)
  await mkdir(path.dirname(target), { recursive: true })
  await cp(source, target)
}
try {
  await cp(path.join(project, 'public'), stage, { recursive: true })
  await cp(path.join(build, 'static'), path.join(stage, '_next/static'), {
    recursive: true,
  })
  const prerender = JSON.parse(
    await readFile(path.join(build, 'prerender-manifest.json'), 'utf8'),
  )
  for (const route of routes) {
    const relative = route.slice(1)
    const file = path.join(build, 'server/pages', relative || 'index')
    await copyFile(file + '.html', path.join(relative, 'index.html'))
    const data = prerender.routes[route]?.dataRoute
    if (data) await copyFile(file + '.json', data.replace(/^\//, ''))
  }
  await copyFile(path.join(build, 'server/pages/404.html'), '404.html')
  const sitemap = routes.map(
    (route) =>
      '<url><loc>' +
      siteUrl +
      (route === '/' ? '/' : route + '/') +
      '</loc></url>',
  )
  await Promise.all([
    writeFile(path.join(stage, '.nojekyll'), ''),
    writeFile(
      path.join(stage, 'robots.txt'),
      'User-agent: *\nAllow: /\nSitemap: ' + siteUrl + '/sitemap.xml\n',
    ),
    writeFile(
      path.join(stage, 'sitemap.xml'),
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        sitemap.join('\n') +
        '\n</urlset>\n',
    ),
  ])
  await rm(output, { recursive: true, force: true })
  await rename(stage, output)
  console.log(
    'Exported ' +
      routes.length +
      ' routes and the custom 404 to dist/pages for ' +
      siteUrl +
      '/',
  )
} finally {
  await rm(stage, { recursive: true, force: true })
}
