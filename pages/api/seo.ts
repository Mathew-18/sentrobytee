import type { NextApiRequest, NextApiResponse } from 'next'
import { seoResponse } from '../../server/seo.mjs'
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const r = seoResponse(
    req.query.file === 'robots' ? '/robots.txt' : '/sitemap.xml',
    process.env.SITE_URL || 'http://' + req.headers.host,
  )
  r.headers.forEach((v, k) => res.setHeader(k, v))
  res.send(await r.text())
}
