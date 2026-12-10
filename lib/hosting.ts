/** Build-time public URLs. API credentials belong exclusively to the API host. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''
export const isPagesBuild = process.env.NEXT_PUBLIC_PAGES_BUILD === '1'

export function localPath(path: string): string {
  return path.startsWith('/') && !path.startsWith('//') ? basePath + path : path
}

/** Pages serves directory indexes. Include the slash before the query or fragment. */
export function routeHref(href: string): string {
  if (!isPagesBuild || !href.startsWith('/') || href.startsWith('//'))
    return localPath(href)
  const suffixIndex = href.search(/[?#]/)
  const path = suffixIndex < 0 ? href : href.slice(0, suffixIndex)
  const suffix = suffixIndex < 0 ? '' : href.slice(suffixIndex)
  return localPath(path.endsWith('/') ? path : path + '/') + suffix
}

export function apiPath(action: 'status' | 'chat' | 'contact'): string | null {
  const origin = process.env.NEXT_PUBLIC_API_ORIGIN
  if (origin) return origin.replace(/\/$/, '') + '/api/' + action
  return isPagesBuild ? null : localPath('/api/' + action)
}
