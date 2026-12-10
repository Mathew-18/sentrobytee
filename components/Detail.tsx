import { ServiceLab } from './ServiceLab'
import { localPath } from '../lib/hosting'
import { LocalLink } from './LocalLink'
import { useId } from 'react'
import { Service, servicePath } from '../lib/site'
import { ServiceIcon } from './Icons'
import {
  Bread,
  CheckList,
  CTA,
  Eyebrow,
  Faq,
  SectionHead,
  ServiceLinks,
  Steps,
  WhatsApp,
} from './Shared'
const geometry: Record<string, number[][]> = {
  network: [
    [12, 55],
    [38, 28],
    [65, 55],
    [89, 30],
  ],
  security: [
    [12, 50],
    [38, 50],
    [64, 50],
    [89, 50],
  ],
  servers: [
    [12, 58],
    [38, 30],
    [65, 30],
    [89, 58],
  ],
  hardware: [
    [12, 60],
    [38, 50],
    [65, 40],
    [89, 30],
  ],
  support: [
    [12, 30],
    [38, 55],
    [65, 55],
    [89, 30],
  ],
  storage: [
    [12, 40],
    [38, 40],
    [64, 62],
    [89, 36],
  ],
  web: [
    [12, 50],
    [38, 30],
    [65, 54],
    [89, 35],
  ],
  cloud: [
    [12, 58],
    [38, 34],
    [65, 56],
    [89, 28],
  ],
  automation: [
    [12, 56],
    [38, 24],
    [65, 58],
    [89, 28],
  ],
  consulting: [
    [12, 66],
    [38, 54],
    [65, 42],
    [89, 30],
  ],
}
function Diagram({ s }: { s: Service }) {
  const id = useId().replace(/:/g, ''),
    n = s.diagram.nodes.length,
    pts = s.diagram.nodes.map((_, i) => [
      ((i + 0.5) * 100) / n,
      (geometry[s.slug] || geometry.network)[i % 4][1],
    ])
  const path = pts
    .map(([x, y], i) =>
      i
        ? 'H ' + (pts[i - 1][0] + x) * 5 + ' V ' + y + ' H ' + x * 10
        : 'M ' + x * 10 + ' ' + y,
    )
    .join(' ')
  return (
    <figure className="diagram">
      <figcaption>{s.diagram.title}</figcaption>
      <div className="schematic">
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={id}>
              <stop stopColor="#1594ae" />
              <stop offset="1" stopColor="#4de5ca" />
            </linearGradient>
          </defs>
          <path
            d={path}
            stroke={'url(#' + id + ')'}
            strokeWidth="2"
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="signal"
            d={path}
            fill="none"
            stroke="white"
            strokeDasharray="22 430"
            strokeWidth="2"
          />
        </svg>
        {pts.map(([x, y], i) => (
          <span
            key={i}
            className="diagram-dot"
            style={{ left: x + '%', top: y + '%' }}
          />
        ))}
      </div>
      <ol>
        {s.diagram.nodes.map((node) => (
          <li key={node}>{node}</li>
        ))}
      </ol>
    </figure>
  )
}
export function Detail({ s }: { s: Service }) {
  const visualFirst = [
    'network',
    'cloud',
    'storage',
    'automation',
    'servers',
  ].includes(s.slug)
  const design = (
    <section className="section dark">
      <div className="wrap">
        <SectionHead tag="Architecture & process" title={s.processTitle} />
        <Diagram s={s} />
        <Steps items={s.steps} />
      </div>
    </section>
  )
  return (
    <article className={'detail env-' + s.slug}>
      <section className="detail-hero">
        <picture>
          <img
            fetchPriority="high"
            src={localPath('/art/' + s.slug + '.webp')}
            alt={s.title + ' technology environment'}
            className="detail-art"
          />
        </picture>
        <div className="wrap detail-inner">
          <Bread
            items={[{ name: 'Services', href: '/services' }, { name: s.short }]}
          />
          <Eyebrow>{s.kicker}</Eyebrow>
          <h1>{s.headline}</h1>
          <p>{s.intro}</p>
          <div className="actions">
            <LocalLink
              className="btn primary"
              href={'/contact?service=' + s.slug + '#enquiry'}
            >
              Discuss this service
            </LocalLink>
            <WhatsApp message={s.message} label="WhatsApp enquiry" />
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>{s.short}</Eyebrow>
            <h2>{s.title}</h2>
            <p>{s.problem}</p>
          </div>
          <div className="outcomes">
            <h3>What this helps you do</h3>
            <CheckList items={s.outcomes} />
          </div>
        </div>
      </section>
      <ServiceLab s={s} />
      {visualFirst && design}
      <section className="section pale">
        <div className="wrap">
          <SectionHead tag="Service scope" title="What the work can include." />
          <div className="scope-grid">
            {s.groups.map((g) => (
              <div key={g.title}>
                <ServiceIcon name={s.slug} />
                <h3>{g.title}</h3>
                <CheckList items={g.items} />
              </div>
            ))}
          </div>
        </div>
      </section>
      {!visualFirst && design}
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>Technology stack</Eyebrow>
            <h2>Tools for this environment.</h2>
          </div>
          <div className="tech-cloud">
            {s.stack.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </section>
      <section className="section pale">
        <div className="wrap split faq-layout">
          <div>
            <Eyebrow>Service FAQ</Eyebrow>
            <h2>Common questions.</h2>
          </div>
          <Faq items={s.faqs} />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <SectionHead tag="Related services" title="Connected to this work." />
          <ServiceLinks slugs={s.related} />
        </div>
      </section>
      <CTA
        slug={s.slug}
        message={s.message}
        title={'Discuss ' + s.short.toLowerCase() + '.'}
        copy={s.summary}
      />
    </article>
  )
}
