import { handleAPI } from '../server/api.mjs'

const routes = new Set(['/api/status', '/api/contact', '/api/chat'])

function providerFetch(input, init) {
  // A manual redirect is returned as a non-2xx response. The shared handler
  // rejects it, and credentials are never forwarded to a different receiver.
  return fetch(input, { ...init, redirect: 'manual' })
}

export default {
  fetch(request, env) {
    const route = new URL(request.url).pathname.replace(/\/$/, '')
    if (!routes.has(route)) {
      return Response.json(
        { error: 'Endpoint unavailable.' },
        {
          status: 404,
          headers: {
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
          },
        },
      )
    }
    const clientKey = request.headers.get('CF-Connecting-IP') || 'shared'
    return handleAPI(request, env, clientKey, providerFetch)
  },
}
