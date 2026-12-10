import { Atmosphere } from './Atmosphere'
import { localPath } from '../lib/hosting'
import { LocalLink } from './LocalLink'
import type { ReactNode } from 'react'
import { ChevronRight, Plus, MessageCircle, Check } from 'lucide-react'
import { whatsapp, serviceBy, servicePath } from '../lib/site'
import { ServiceIcon } from './Icons'

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow">
      <i />
      {children}
    </span>
  )
}
export function WhatsApp({
  message,
  label = 'Enquire on WhatsApp',
  className = 'btn secondary',
}: {
  message?: string
  label?: string
  className?: string
}) {
  return (
    <LocalLink
      href={whatsapp(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      <MessageCircle size={17} aria-hidden="true" />
      {label}
    </LocalLink>
  )
}
export function SectionHead({
  tag,
  title,
  copy,
  children,
}: {
  tag: string
  title: string
  copy?: string
  children?: ReactNode
}) {
  return (
    <div className="section-head">
      <div>
        <Eyebrow>{tag}</Eyebrow>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {children}
    </div>
  )
}
export function Faq({
  items,
}: {
  items: { q: string; a: string; contactLinks?: boolean }[]
}) {
  return (
    <div className="faq">
      {items.map(({ q, a, contactLinks }) => (
        <details key={q}>
          <summary>
            {q}
            <Plus size={18} />
          </summary>
          <p>
            {contactLinks && (
              <>
                Use the{' '}
                <LocalLink className="text-link" href="/contact#enquiry">
                  enquiry form
                </LocalLink>{' '}
                or{' '}
                <LocalLink
                  className="text-link"
                  href={whatsapp()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  start a WhatsApp conversation
                </LocalLink>
                .{' '}
              </>
            )}
            {a}
          </p>
        </details>
      ))}
    </div>
  )
}
export function Bread({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="bread">
      <LocalLink href="/">Home</LocalLink>
      {items.map((i) => (
        <span key={i.name}>
          <ChevronRight size={13} />
          {i.href ? <LocalLink href={i.href}>{i.name}</LocalLink> : i.name}
        </span>
      ))}
    </nav>
  )
}
export function InnerHero({
  title,
  copy,
  tag,
  art,
  crumb,
  children,
}: {
  title: string
  copy: string
  tag: string
  art: string
  crumb: string
  children?: ReactNode
}) {
  return (
    <section className={'inner-hero inner-' + art}>
      <img
        className="inner-art"
        src={localPath(
          (['industries', 'technologies', 'projects'].includes(art)
            ? '/nexus-art/'
            : '/art/') +
            art +
            '.webp',
        )}
        alt={crumb + ' technology environment'}
        fetchPriority="high"
      />
      <div className="wrap inner-content">
        <Bread items={[{ name: crumb }]} />
        <Eyebrow>{tag}</Eyebrow>
        <h1>{title}</h1>
        <p>{copy}</p>
        {children}
      </div>
    </section>
  )
}
export function CTA({
  title = 'What does your business need next?',
  copy = 'Tell us about the systems you run, the challenge you face or the project you have in mind.',
  slug,
  message,
}: {
  title?: string
  copy?: string
  slug?: string
  message?: string
}) {
  return (
    <section className="cta">
      <Atmosphere />
      <div className="wrap cta-inner">
        <div>
          <Eyebrow>Get in touch</Eyebrow>
          <h2>{title}</h2>
          <p>{copy}</p>
        </div>
        <div className="actions">
          <LocalLink
            className="btn primary"
            href={'/contact' + (slug ? '?service=' + slug : '')}
          >
            Start a Project
          </LocalLink>
          <LocalLink href="/contact" className="btn secondary">
            Contact Us
          </LocalLink>
          <WhatsApp message={message} />
        </div>
      </div>
    </section>
  )
}
export function ServiceLinks({ slugs }: { slugs: string[] }) {
  return (
    <div className="service-links">
      {slugs.map((slug) => {
        const s = serviceBy(slug)
        return (
          s && (
            <LocalLink key={slug} href={servicePath(slug)}>
              <ServiceIcon name={slug} size={17} />
              {s.short}
            </LocalLink>
          )
        )
      })}
    </div>
  )
}
export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="checks">
      {items.map((x) => (
        <li key={x}>
          <Check size={16} />
          {x}
        </li>
      ))}
    </ul>
  )
}
export function Steps({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ol className="steps">
      {items.map((s, i) => (
        <li key={s.title}>
          <span className="step-marker">{String(i + 1).padStart(2, '0')}</span>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  )
}
