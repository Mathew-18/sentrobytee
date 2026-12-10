// A browser origin has no credentials, application path, query string or fragment.
export function httpsOrigin(value) {
  if (typeof value !== 'string' || !value.trim() || /[*?#]/.test(value))
    return null
  try {
    const url = new URL(value)
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.pathname !== '/'
    )
      return null
    return url.origin
  } catch {
    return null
  }
}

// SITE_URL describes the frontend, which can live on another host or under a repository path.
export function apiRequestURL(action, headers, encrypted, trustProxy) {
  const host = headers.get('host')
  if (!host || /[\s\\\/@?#]/.test(host))
    throw new TypeError('Invalid request host')
  const forwarded = trustProxy
    ? headers.get('x-forwarded-proto')?.split(',')[0].trim()
    : null
  const protocol = forwarded === 'https' || encrypted ? 'https' : 'http'
  return new URL('/api/' + encodeURIComponent(action), protocol + '://' + host)
}
