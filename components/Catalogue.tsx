import { localPath } from '../lib/hosting'
import { LocalLink } from './LocalLink'
import { useState } from 'react'
import { services, servicePath } from '../lib/site'
import { ServiceIcon } from './Icons'
const order = [
  'support',
  'servers',
  'storage',
  'web',
  'automation',
  'hardware',
  'security',
  'cloud',
  'network',
  'consulting',
]
const arranged = order.map((k) => services.find((s) => s.slug === k)!)
export function Catalogue({ compact = false }: { compact?: boolean }) {
  const [category, setCategory] = useState('All services')
  const filtered = arranged.filter(
    (s) => category === 'All services' || s.category === category,
  )
  return (
    <>
      <div className="filters" aria-label="Filter service divisions">
        {[
          'All services',
          'Infrastructure',
          'Security & continuity',
          'Digital solutions',
          'Advisory',
        ].map((x) => (
          <button
            type="button"
            aria-pressed={category === x}
            className={category === x ? 'selected' : ''}
            onClick={() => setCategory(x)}
            key={x}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="cards">
        {filtered.slice(0, compact ? 3 : 10).map((s) => (
          <LocalLink
            className="service-card"
            href={servicePath(s.slug)}
            key={s.slug}
          >
            <div className="card-art">
              <img
                loading="lazy"
                src={localPath('/nexus-art/' + s.art + '-hero.webp')}
                width="560"
                height="315"
                alt={s.title + ' environment'}
              />
            </div>
            <div className="card-body">
              <span className="service-num">
                {String(order.indexOf(s.slug) + 1).padStart(2, '0')}
              </span>
              <div className="card-label">
                <ServiceIcon name={s.slug} size={16} />
                {s.category}
              </div>
              <h3>{s.short}</h3>
              <p>{s.summary}</p>
              <span className="explore">Explore Service</span>
            </div>
          </LocalLink>
        ))}
      </div>
      {compact && filtered.length > 3 && (
        <div className="compact-services">
          {filtered.slice(3).map((s) => (
            <LocalLink href={servicePath(s.slug)} key={s.slug}>
              <ServiceIcon name={s.slug} size={17} />
              {s.short}
            </LocalLink>
          ))}
        </div>
      )}
    </>
  )
}
