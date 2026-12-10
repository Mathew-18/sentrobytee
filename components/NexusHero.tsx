import { useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { ChevronRight, Layers3, Scan } from 'lucide-react'
import { localPath } from '../lib/hosting'
import { serviceBy, servicePath } from '../lib/site'
import { OrbitalField } from './OrbitalField'
import { MotionControl, pausedMotion } from './Motion'
import { Atmosphere } from './Atmosphere'
import { LocalLink } from './LocalLink'
import { ServiceIcon } from './Icons'

// Projected locations on the front face of the globe, in percent of the artwork.
const nodes = [
  { slug: 'network', label: 'Networking', x: 71, y: 28, bend: -65 },
  { slug: 'security', label: 'Cybersecurity', x: 22, y: 34, bend: 72 },
  { slug: 'cloud', label: 'Cloud', x: 54, y: 16, bend: 58 },
  { slug: 'automation', label: 'AI & automation', x: 73, y: 72, bend: -82 },
  { slug: 'servers', label: 'Servers', x: 83, y: 47, bend: -58 },
  { slug: 'web', label: 'Web development', x: 34, y: 73, bend: 65 },
  { slug: 'support', label: 'IT support', x: 18, y: 54, bend: 55 },
  { slug: 'storage', label: 'Storage', x: 55, y: 83, bend: -55 },
  { slug: 'hardware', label: 'Hardware', x: 39, y: 32, bend: -42 },
  { slug: 'consulting', label: 'IT consulting', x: 58, y: 62, bend: -26 },
] as const
export type Slug = (typeof nodes)[number]['slug']
type Node = (typeof nodes)[number]

function routeCurve(node: Node) {
  const x = node.x * 10
  const y = node.y * 10
  const dx = x - 500
  const dy = y - 500
  const distance = Math.hypot(dx, dy)
  const cx = 500 + dx * 0.48 - (dy / distance) * node.bend
  const cy = 500 + dy * 0.48 + (dx / distance) * node.bend
  return `M500 500 Q${cx} ${cy} ${x} ${y}`
}

function Globe({ current }: { current: Slug }) {
  const [preview, setPreview] = useState<Slug | null>(null)
  const [missingArt, setMissingArt] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const active = preview ?? current
  function tilt(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse' || pausedMotion()) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 100
    const y = ((e.clientY - box.top) / box.height) * 100
    const nearest = nodes.reduce((a, b) =>
      Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b,
    )
    setPreview(
      Math.hypot(nearest.x - x, nearest.y - y) < 7 ? nearest.slug : null,
    )
    e.currentTarget.style.setProperty(
      '--nx-px',
      `${6 * ((e.clientX - box.left) / box.width - 0.5)}px`,
    )
    e.currentTarget.style.setProperty(
      '--nx-py',
      `${6 * ((e.clientY - box.top) / box.height - 0.5)}px`,
    )
  }
  function resetTilt() {
    setPreview(null)
    stage.current?.style.removeProperty('--nx-px')
    stage.current?.style.removeProperty('--nx-py')
  }
  return (
    <div className="nx-instrument">
      <div
        className="nx-globe-stage"
        ref={stage}
        onPointerMove={tilt}
        onPointerLeave={resetTilt}
      >
        <div className="nx-globe-plane">
          <div className="nx-globe-atmosphere" />
          {missingArt ? (
            <div className="nx-fallback-earth" />
          ) : (
            <img
              className="nx-earth-image"
              src={localPath('/nexus-art/globe.webp')}
              width="900"
              height="900"
              alt="Illuminated network globe connecting ten service divisions"
              fetchPriority="high"
              onError={() => setMissingArt(true)}
            />
          )}
          <OrbitalField />
          <svg className="nx-routes" viewBox="0 0 1000 1000" aria-hidden="true">
            <defs>
              <linearGradient
                id="nx-route-metal"
                x2="1"
                y2=".65"
                gradientUnits="objectBoundingBox"
              >
                <stop stopColor="#8e7cff" />
                <stop offset=".5" stopColor="#9de9ff" />
                <stop offset="1" stopColor="#00dfec" />
              </linearGradient>
            </defs>
            <g className="nx-orbits" fill="none" strokeWidth="1.2">
              <ellipse
                cx="500"
                cy="500"
                rx="448"
                ry="352"
                transform="rotate(-28 500 500)"
                strokeDasharray="1 10"
              />
              <ellipse
                cx="500"
                cy="500"
                rx="463"
                ry="188"
                transform="rotate(-27 500 500)"
              />
            </g>
            {nodes.map((node, i) => (
              <g
                key={node.slug}
                className={
                  node.slug === active ? 'nx-route chosen' : 'nx-route'
                }
              >
                <path d={routeCurve(node)} />
                <path
                  className="nx-pulse"
                  d={routeCurve(node)}
                  pathLength="100"
                  style={{ animationDelay: `-${i * 0.74}s` }}
                />
              </g>
            ))}
          </svg>
          <span className="nx-core" aria-hidden="true">
            <img
              width="26"
              height="26"
              src={localPath('/brand/favicon.png')}
              alt=""
            />
          </span>
          {nodes.map((node) => (
            <LocalLink
              key={node.slug}
              href={servicePath(node.slug)}
              className={
                'nx-node ' +
                (active === node.slug ? 'chosen ' : '') +
                (['network', 'security', 'cloud'].includes(node.slug)
                  ? 'nx-named'
                  : '')
              }
              style={
                {
                  '--node-x': node.x + '%',
                  '--node-y': node.y + '%',
                } as CSSProperties
              }
              aria-label={'Explore ' + serviceBy(node.slug)!.short}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setPreview(node.slug)
              }}
              onPointerLeave={() => setPreview(null)}
              onFocus={() => setPreview(node.slug)}
              onBlur={() => setPreview(null)}
            >
              <span className="nx-node-light" />
              <span
                className={
                  'nx-node-name ' + (node.x > 60 ? 'to-right' : 'to-left')
                }
              >
                {node.label}
              </span>
            </LocalLink>
          ))}
        </div>
      </div>
    </div>
  )
}

export function NexusHero({ current }: { current: Slug }) {
  return (
    <section className="nx-hero" id="nexus-home" aria-labelledby="nx-headline">
      <Atmosphere />
      <div className="nx-grid-field" aria-hidden="true" />
      <div className="nx-hero-inner wrap">
        <div className="nx-hero-copy">
          <span className="nx-kicker">
            <i />
            Technology solutions &amp; managed services
          </span>
          <h1 id="nx-headline">
            <span>ENGINEERING</span> <span>THE FUTURE OF</span>{' '}
            <em>CONNECTED</em> <em>TECHNOLOGY.</em>
          </h1>
          <p>
            Your Central Technology Partner for building, securing, managing,
            and modernizing digital infrastructure.
          </p>
          <div className="nx-actions">
            <LocalLink className="nx-button nx-primary" href="#ecosystem">
              <Layers3 size={17} />
              Enter the Digital Nexus
            </LocalLink>
            <LocalLink
              className="nx-button nx-secondary"
              href="/contact#enquiry"
            >
              Start a Project
            </LocalLink>
          </div>
        </div>
        <div className="orbital-console">
          <Globe current={current} />
          <div className="orbital-toolbar">
            <MotionControl />
          </div>
        </div>
      </div>
    </section>
  )
}

export function NexusExplorer({
  current,
  onSelect,
}: {
  current: Slug
  onSelect: (slug: Slug) => void
}) {
  const service = serviceBy(current)!
  return (
    <section
      id="ecosystem"
      className="nx-explorer"
      aria-labelledby="nx-explorer-title"
    >
      <div className="wrap">
        <div className="nx-explorer-heading">
          <div>
            <span className="nx-kicker">
              <i />
              Service ecosystem
            </span>
            <h2 id="nx-explorer-title">Interactive Digital Nexus</h2>
          </div>
          <p>Select a division to explore its technologies and scope.</p>
        </div>
        <div className="nx-console">
          <div
            className="nx-selector"
            role="group"
            aria-label="Service divisions"
          >
            {nodes.map((node) => (
              <button
                type="button"
                key={node.slug}
                aria-pressed={current === node.slug}
                aria-controls="nx-division-detail"
                onClick={() => onSelect(node.slug)}
              >
                <img
                  className="division-backdrop"
                  aria-hidden="true"
                  loading="lazy"
                  alt=""
                  src={localPath(
                    '/art/' + serviceBy(node.slug)!.art + '-small.webp',
                  )}
                />
                <ServiceIcon name={node.slug} size={20} />
                <span>{node.label}</span>
                <ChevronRight className="nx-selector-chevron" size={14} />
              </button>
            ))}
          </div>
          <article
            className="nx-division"
            id="nx-division-detail"
            aria-live="polite"
          >
            <img
              key={current}
              className="nx-division-art"
              src={localPath('/art/' + service.art + '.webp')}
              alt={service.short + ' technology environment'}
              loading="lazy"
              width="960"
              height="540"
            />
            <div className="nx-division-copy">
              <span className="nx-division-kicker">
                <Scan size={15} />
                {service.category}
              </span>
              <h3>{service.short}</h3>
              <p>{service.summary}</p>
              <ul aria-label="Technologies">
                {service.stack.slice(0, 3).map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              <nav
                className="division-relations"
                aria-label="Related divisions"
              >
                <small>Connected divisions</small>
                {service.related.map((slug) => (
                  <LocalLink key={slug} href={servicePath(slug)}>
                    {serviceBy(slug)?.short}
                  </LocalLink>
                ))}
              </nav>
              <LocalLink className="nx-divlink" href={servicePath(current)}>
                Explore this service <ChevronRight size={15} />
              </LocalLink>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
