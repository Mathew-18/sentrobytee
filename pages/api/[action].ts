import type { NextApiRequest, NextApiResponse } from 'next'
import { Readable } from 'node:stream'
import { handleAPI } from '../../server/api.mjs'
import { apiRequestURL } from '../../server/origins.mjs'

export const config = { api: { bodyParser: false } }

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(name, value)
    else if (Array.isArray(value)) headers.set(name, value.join(', '))
  }
  const trustProxy = process.env.TRUST_PROXY === '1'
  const clientKey =
    (trustProxy && headers.get('x-real-ip')) ||
    req.socket.remoteAddress ||
    'shared'
  const encrypted = 'encrypted' in req.socket && req.socket.encrypted === true
  let url: URL
  try {
    url = apiRequestURL(
      String(req.query.action),
      headers,
      encrypted,
      trustProxy,
    )
  } catch {
    res.status(400).json({ error: 'Invalid request host.' })
    return
  }
  const init: RequestInit & { duplex?: 'half' } = {
    method: req.method,
    headers,
  }
  if (req.method === 'POST') {
    init.body = Readable.toWeb(req) as ReadableStream
    init.duplex = 'half'
  }
  const response = await handleAPI(
    new Request(url, init),
    process.env,
    clientKey,
  )
  response.headers.forEach((value, key) => res.setHeader(key, value))
  res.status(response.status)
  if (response.status === 204 || req.method === 'HEAD') res.end()
  else res.send(await response.text())
}
