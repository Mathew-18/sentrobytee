import type { AnchorHTMLAttributes } from 'react'
import { routeHref } from '../lib/hosting'

/** A normal document link works with Next.js and static hosting, including a direct deep link. */
export function LocalLink({
  href,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} href={href === undefined ? undefined : routeHref(href)} />
  )
}
