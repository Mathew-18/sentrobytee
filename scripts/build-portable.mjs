import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { cp, mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { build } from 'esbuild'
import { windowsProjectFiles } from './portable-resolver.mjs'
import { routes } from '../server/seo.mjs'

const project = fileURLToPath(new URL('../', import.meta.url))
const output = path.join(project, 'dist/portable')
await mkdir(path.join(output, 'assets'), { recursive: true })
const temp = await mkdtemp(path.join(project, 'dist/render-'))
const url = (process.env.SITE_URL || '').replace(/\/$/, '')
if (url && !/^https?:\/\//.test(url))
  throw new Error('SITE_URL must be a public HTTP(S) URL.')
const common = {
  absWorkingDir: project,
  bundle: true,
  jsx: 'automatic',
  logLevel: 'warning',
  define: { 'process.env.NODE_ENV': '"production"' },
  ...(process.platform === 'win32' ? { tsconfigRaw: {} } : {}),
  plugins:
    process.platform === 'win32'
      ? [windowsProjectFiles(project)]
      : [
          {
            name: 'portable-paths',
            setup(build) {
              build.onResolve({ filter: /\/lib\/hosting$/ }, () => ({
                path: path.join(project, 'portable/hosting.ts'),
              }))
            },
          },
        ],
}
try {
  await build({
    ...common,
    platform: 'browser',
    target: 'es2020',
    minify: true,
    format: 'iife',
    entryPoints: ['portable/client.tsx'],
    outfile: path.join(output, 'assets/site.js'),
  })
  const renderModule = path.join(temp, 'render.mjs')
  await build({
    ...common,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    entryPoints: ['portable/render.tsx'],
    outfile: renderModule,
  })
  const { renderPage } = await import(pathToFileURL(renderModule))
  await cp(path.join(project, 'public'), output, { recursive: true })
  const fontCSS = await readFile(path.join(project, 'styles/fonts.css'), 'utf8')
  const styles = (
    await Promise.all(
      ['site.css', 'nexus.css', 'globe.css', 'engineering.css'].map((name) =>
        readFile(path.join(project, 'styles', name), 'utf8'),
      ),
    )
  ).join('\n')
  for (const [, font] of fontCSS.matchAll(/url\('([^']+\.woff2)'\)/g)) {
    await cp(
      path.resolve(project, 'styles', font),
      path.join(output, 'assets', path.basename(font)),
    )
  }
  const relativeFonts = fontCSS.replace(
    /url\('([^']+\.woff2)'\)/g,
    (_, p) => "url('./" + path.basename(p) + "')",
  )
  await writeFile(
    path.join(output, 'assets/site.css'),
    relativeFonts + '\n' + styles,
  )
  const notices = []
  for (const name of [
    'react',
    'react-dom',
    'lucide-react',
    '@fontsource-variable/inter',
    '@fontsource-variable/space-grotesk',
  ]) {
    const license = await readFile(
      path.join(project, 'node_modules', name, 'LICENSE'),
      'utf8',
    )
    notices.push(name + '\n\n' + license)
  }
  await writeFile(
    path.join(output, 'assets/licenses.txt'),
    notices.join('\n\n'),
  )
  await writeFile(
    path.join(output, 'site-config.js'),
    '// Optional HTTPS backend for contact delivery and AI chat. Set only its public origin.\nwindow.SENTROBYTE_API_ORIGIN = "";\n',
  )
  for (const route of routes) {
    const segments = route.split('/').filter(Boolean)
    const directory = path.join(output, ...segments)
    await mkdir(directory, { recursive: true })
    await writeFile(
      path.join(directory, 'index.html'),
      renderPage(route, segments.map(() => '..').join('/') || '.', url),
    )
  }
  const fallback = await readFile(
    path.join(project, 'portable/404.html'),
    'utf8',
  )
  await writeFile(path.join(output, '404.html'), fallback.replace('__SITE_HOME__', url ? new URL(url).pathname.replace(/\/+$/, '') + '/' : '/'))
  await writeFile(
    path.join(output, 'robots.txt'),
    'User-agent: *\nAllow: /\n' +
      (url ? 'Sitemap: ' + url + '/sitemap.xml\n' : ''),
  )
  if (url) {
    const entries = routes.map(
      (r) => '<url><loc>' + url + (r === '/' ? '/' : r + '/') + '</loc></url>',
    )
    await writeFile(
      path.join(output, 'sitemap.xml'),
      '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        entries.join('') +
        '</urlset>',
    )
  } else {
    await rm(path.join(output, 'sitemap.xml'), { force: true })
  }
  console.log(
    'Built ' +
      routes.length +
      ' pages in dist/portable. Publish its contents at the repository root.',
  )
} finally {
  await rm(temp, { recursive: true, force: true })
}

