import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { routes } from '../server/seo.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const base = new URL('https://mathew-18.github.io/sentrobytee/')
const read = (file) => readFileSync(path.join(root, file), 'utf8')
function target(value, page) {
  const u = new URL(value.replaceAll('&amp;', '&'), page)
  if (u.origin !== base.origin) return
  assert.ok(u.pathname.startsWith(base.pathname), u.href)
  const name = decodeURIComponent(u.pathname.slice(base.pathname.length))
  const file = path.join(
    root,
    name.endsWith('/') || !name ? name + 'index.html' : name,
  )
  assert.ok(statSync(file, { throwIfNoEntry: false })?.isFile(), u.href)
}
test('all published routes, local assets, links, page metadata and fonts use the repository path', () => {
  assert.equal(routes.length, 19)
  const sitemap = read('sitemap.xml')
  for (const route of routes) {
    const relative = route === '/' ? '' : route.slice(1) + '/'
    const page = new URL(relative, base),
      html = read(relative + 'index.html')
    assert.ok(html.includes('rel="canonical" href="' + page.href + '"'), route)
    assert.ok(sitemap.includes('<loc>' + page.href + '</loc>'), route)
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, route)
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g))
      target(match[1], page)
    assert.doesNotMatch(html, /Replay (intro|tour)|sentrobyte\.nexus\.entered/i)
    if (relative.startsWith('services/') && relative !== 'services/')
      assert.match(html, /class="technical-plate"/)
  }
  for (const match of read('assets/site.css').matchAll(
    /url\(['"]?([^'"\s)]+)['"]?\)/g,
  ))
    target(match[1], new URL('assets/site.css', base))
  assert.doesNotMatch(
    read('assets/site.js'),
    /sentrobyte\.nexus\.entered|Replay intro|Finish tour/,
  )
  assert.ok(read('robots.txt').includes(base.href + 'sitemap.xml'))
})
