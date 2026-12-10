import { httpsOrigin } from './origins.mjs'

export function createProductionHeaders(apiOrigin) {
  const allowed = httpsOrigin(apiOrigin)
  const connect = allowed ? "'self' " + allowed : "'self'"
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=31536000',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data:",
      "font-src 'self'",
      'connect-src ' + connect,
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self' https://*.chatgpt.com https://chatgpt.com",
    ].join('; '),
  }
}

export const productionHeaders = createProductionHeaders(
  typeof process === 'undefined'
    ? undefined
    : process.env.NEXT_PUBLIC_API_ORIGIN,
)
