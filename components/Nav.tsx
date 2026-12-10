import { MotionControl, usePageMotion } from './Motion'
import { Atmosphere } from './Atmosphere'
import { localPath } from '../lib/hosting'
import { LocalLink } from './LocalLink'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu, X, LayoutGrid } from 'lucide-react'
import { business, nav, services, servicePath, editorial } from '../lib/site'
import { ServiceIcon } from './Icons'
import { WhatsApp } from './Shared'

export function Brand() {
  return (
    <LocalLink href="/" className="brand" aria-label="Sentrobyte home">
      <img
        src={localPath(business.logo)}
        width="212"
        height="48"
        alt="Sentrobyte — Your Central Technology Partner"
      />
    </LocalLink>
  )
}
export function Header({ path }: { path: string }) {
  usePageMotion(path)
  const [open, setOpen] = useState(false),
    [mobile, setMobile] = useState(false)
  const header = useRef<HTMLElement>(null),
    servicesBtn = useRef<HTMLButtonElement>(null),
    menuBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    function dismiss(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) {
        setOpen(false)
        setMobile(false)
      }
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (open) {
          setOpen(false)
          servicesBtn.current?.focus()
        } else if (mobile) {
          setMobile(false)
          menuBtn.current?.focus()
        }
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open, mobile])
  return (
    <header
      className="site-header"
      ref={header}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false)
          setMobile(false)
        }
      }}
    >
      <div className="wrap header-row">
        <Brand />
        <nav
          className={'main-nav ' + (mobile ? 'expanded' : '')}
          aria-label="Main navigation"
          id="main-nav"
        >
          {nav.map(([name, href]) =>
            name === 'Services' ? (
              <div key={name} className="services-nav">
                <button
                  ref={servicesBtn}
                  type="button"
                  className={
                    'navlink ' + (path.startsWith(href) ? 'active' : '')
                  }
                  aria-expanded={open}
                  aria-controls="services-menu"
                  onClick={() => setOpen(!open)}
                >
                  Services <ChevronDown size={14} />
                </button>
                {open && (
                  <div id="services-menu" className="mega">
                    <LocalLink className="mega-title" href="/services">
                      <LayoutGrid size={17} />
                      All services
                    </LocalLink>
                    <div>
                      {services.map((s) => (
                        <LocalLink key={s.slug} href={servicePath(s.slug)}>
                          <ServiceIcon name={s.slug} size={19} />
                          <span>
                            {s.short}
                            <small>{s.summary}</small>
                          </span>
                        </LocalLink>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <LocalLink
                className={'navlink ' + (path === href ? 'active' : '')}
                key={name}
                aria-current={path === href ? 'page' : undefined}
                href={href}
              >
                {name}
              </LocalLink>
            ),
          )}
        </nav>
        <div className="nav-actions">
          <LocalLink className="btn quote" href="/contact#enquiry">
            Let’s Talk
          </LocalLink>
          <button
            ref={menuBtn}
            type="button"
            className="menu-btn"
            aria-label={mobile ? 'Close navigation' : 'Open navigation'}
            aria-expanded={mobile}
            aria-controls="main-nav"
            onClick={() => {
              setMobile(!mobile)
              setOpen(false)
            }}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer>
      <Atmosphere />
      <div className="wrap">
        <div className="footer-call">
          Your technology. Connected. Protected. Future-ready.
        </div>
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p>
              Technology solutions and managed services for the systems your
              business depends on.
            </p>
            <strong className="footer-motto">Build. Secure. Manage. Modernize.</strong>
            <WhatsApp className="text-link" label="Chat on WhatsApp" />
            {business.email && (
              <LocalLink href={'mailto:' + business.email}>
                {business.email}
              </LocalLink>
            )}
            {business.address && <address>{business.address}</address>}
          </div>
          <div>
            <h3>Explore</h3>
            {nav.map(([n, h]) => (
              <LocalLink key={h} href={h}>
                {n}
              </LocalLink>
            ))}
          </div>
          <div>
            <h3>Service divisions</h3>
            {services.map((s) => (
              <LocalLink key={s.slug} href={servicePath(s.slug)}>
                {s.short}
              </LocalLink>
            ))}
          </div>
          <div>
            <h3>Industries</h3>
            {editorial.industries.map((i) => (
              <LocalLink key={i.slug} href={'/industries#' + i.slug}>
                {i.title}
              </LocalLink>
            ))}
          </div>
        </div>
        <div className="footer-links">
          <MotionControl />
          <LocalLink href="/privacy">Privacy Policy</LocalLink>
          <LocalLink href="/terms">Terms of Service</LocalLink>
        </div>
        <div className="footer-tail">
          <span>
            © {new Date().getFullYear()} {business.name}
          </span>
          <span>{business.tagline}</span>
          {Object.entries(business.socialLinks as Record<string, string>).map(
            ([name, url]) => (
              <LocalLink key={name} href={url} rel="noopener noreferrer">
                {name}
              </LocalLink>
            ),
          )}
        </div>
      </div>
    </footer>
  )
}
