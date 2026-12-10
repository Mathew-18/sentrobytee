// The same HTML can be served at a domain root or below any repository path.
let root = '.'
export function setPageRoot(relativeRoot: string) {
  root = relativeRoot
}

export function localPath(path: string) {
  return path.startsWith('/') && !path.startsWith('//') ? root + path : path
}

export function routeHref(href: string) {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const index = href.search(/[?#]/)
  const path = index === -1 ? href : href.slice(0, index)
  const suffix = index === -1 ? '' : href.slice(index)
  return localPath(path.endsWith('/') ? path : path + '/') + suffix
}

declare global {
  interface Window { SENTROBYTE_API_ORIGIN?: string }
}
export function apiPath(action: 'status' | 'chat' | 'contact') {
  const configured = typeof window !== 'undefined' && window.SENTROBYTE_API_ORIGIN
  if (!configured) return null
  try {
    const url = new URL(configured)
    if (url.protocol !== 'https:' || url.origin !== configured.replace(/\/$/, '')) return null
    return url.origin + '/api/' + action
  } catch { return null }
}

