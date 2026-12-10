import { localPath } from '../lib/hosting'
import { LocalLink } from './LocalLink'
import { useState, useEffect } from 'react'
import { Compass, Focus, Layers3, BookOpen } from 'lucide-react'
import { editorial, processSteps } from '../lib/site'
import {
  CTA,
  InnerHero,
  Eyebrow,
  SectionHead,
  ServiceLinks,
  CheckList,
  Steps,
} from './Shared'
import { Catalogue } from './Catalogue'
export function ServicesPage() {
  return (
    <>
      <InnerHero
        tag="Service directory"
        crumb="Services"
        title="Technology services, connected."
        copy="Explore ten specialist divisions, from the devices on a desk to the infrastructure and applications behind them."
        art="network"
      />
      <section className="section pale">
        <div className="wrap">
          <SectionHead
            tag="Our capabilities"
            title="Explore our service divisions."
          />
          <Catalogue />
        </div>
      </section>
      <CTA />
    </>
  )
}
export function About() {
  return (
    <>
      <InnerHero
        tag="About Sentrobyte"
        title="Your central technology partner."
        copy="Sentrobyte is a developing technology solutions and managed services business built around a simple idea. A company’s systems work better when someone understands how they fit together."
        crumb="About"
        art="about"
      />
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>Brand story</Eyebrow>
            <h2>A central point for connected work.</h2>
          </div>
          <div>
            <p>
              A network change can affect a file share. A new website can
              introduce hosting, identity and backup needs. Sentrobyte brings
              these conversations into one place.
            </p>
            <p>
              Our name reflects the idea of a central hub for digital
              technology. Our scope connects everyday IT operations with the
              work of building, securing, managing and modernizing business
              systems.
            </p>
          </div>
        </div>
      </section>
      <section className="section pale">
        <div className="wrap dual">
          <article>
            <Compass />
            <h2>Our vision</h2>
            <p>
              Give businesses a coherent technology environment they can
              understand, operate and improve as their needs change.
            </p>
          </article>
          <article>
            <Focus />
            <h2>Our mission</h2>
            <p>
              Translate business requirements into practical infrastructure,
              secure access and maintainable applications, with clear decisions
              at each stage.
            </p>
          </article>
        </div>
      </section>
      <section className="section dark">
        <div className="wrap">
          <SectionHead tag="How we work" title="Our approach to delivery." />
          <Steps items={processSteps} />
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>Values & philosophy</Eyebrow>
            <h2>Make technology understandable.</h2>
            <p>
              We favour tools that fit the workload, changes that can be tested,
              and documentation that another person can use.
            </p>
          </div>
          <div className="values">
            {[
              [
                'Clarity',
                'Record the scope, ownership and assumptions before work begins.',
              ],
              [
                'Care',
                'Consider access, data handling and recovery alongside the feature request.',
              ],
              [
                'Practicality',
                'Balance operational complexity, cost and business need.',
              ],
              [
                'Continuity',
                'Plan for maintenance, handover and the next person responsible.',
              ],
            ].map(([t, d]) => (
              <div key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section pale">
        <div className="wrap split">
          <div>
            <Eyebrow>Why Sentrobyte</Eyebrow>
            <h2>A commitment to the whole environment.</h2>
          </div>
          <p>
            Our commitment is to connect the technical plan to your business
            context. For each engagement, we aim to identify dependencies,
            explain trade-offs and agree what happens after delivery.
          </p>
        </div>
      </section>
      <CTA />
    </>
  )
}
export function Industries() {
  return (
    <>
      <InnerHero
        tag="Industries"
        title="Different operations. Specific requirements."
        copy="The daily work of a school, a clinic and a software team puts different demands on technology. Explore the choices each environment calls for."
        crumb="Industries"
        art="industries"
      />
      <section className="section pale">
        <div className="wrap">
          <SectionHead
            tag="Business environments"
            title="Find your industry."
          />
          <div className="industry-index">
            {editorial.industries.map((i) => (
              <LocalLink key={i.slug} href={'#' + i.slug}>
                {i.title}
              </LocalLink>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap editorial-list">
          {editorial.industries.map((i) => (
            <article id={i.slug} key={i.slug}>
              <div>
                <span className="card-label">Industry focus</span>
                <h2>{i.title}</h2>
              </div>
              <div>
                <h3>Technology challenge</h3>
                <p>{i.challenge}</p>
                <h3>How we can help</h3>
                <p>{i.approach}</p>
                <ServiceLinks slugs={i.services} />
              </div>
            </article>
          ))}
        </div>
      </section>
      <CTA />
    </>
  )
}
export function Technologies() {
  return (
    <>
      <InnerHero
        tag="Technology expertise"
        title="The tools behind the architecture."
        copy="A platform belongs in a design when it fits the workload, the operating team and the recovery plan. Explore the technologies in our service scope."
        art="technologies"
        crumb="Technologies"
      />
      <section className="section pale">
        <div className="wrap">
          <SectionHead
            tag="Platform directory"
            title="Explore by technology family."
          />
          <div className="technology-grid">
            {editorial.technologies.map((t) => (
              <article key={t.title}>
                <h2>{t.title}</h2>
                <p>{t.description}</p>
                <div className="tech-cloud">
                  {t.items.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
                <ServiceLinks slugs={t.services} />
              </article>
            ))}
          </div>
        </div>
      </section>
      <CTA />
    </>
  )
}
export function Projects() {
  const [active, setActive] = useState(editorial.projects[0].slug)
  useEffect(() => {
    function read() {
      const slug = window.location.hash.slice(1)
      if (editorial.projects.some((p) => p.slug === slug)) setActive(slug)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])
  const p = editorial.projects.find((p) => p.slug === active)!
  return (
    <>
      <InnerHero
        tag="Sample solutions"
        title="Anatomy of a technology project."
        copy="Seven illustrative project concepts show how a business requirement can become an architecture, a work plan and a set of handover materials."
        art="projects"
        crumb="Projects"
      />
      <section className="section pale">
        <div className="wrap">
          <SectionHead
            tag="Project library"
            title="Explore concept projects."
            copy="These examples illustrate possible scopes of work. Each one describes a hypothetical environment."
          />
          <div className="project-library">
            <nav aria-label="Concept projects">
              {editorial.projects.map((item) => (
                <LocalLink
                  className={item.slug === active ? 'selected' : ''}
                  aria-current={item.slug === active ? 'true' : undefined}
                  key={item.slug}
                  href={'#' + item.slug}
                  onClick={() => setActive(item.slug)}
                >
                  {item.title}
                </LocalLink>
              ))}
            </nav>
            <article key={p.slug} className="project-detail" id={p.slug}>
              <img
                src={localPath('/art/' + p.art + '.webp')}
                alt={p.title + ' concept environment'}
                loading="lazy"
              />
              <div>
                <span className="card-label">
                  Concept project · {p.category}
                </span>
                <h2>{p.title}</h2>
                <p>{p.brief}</p>
                <h3>Proposed design</h3>
                <p>{p.design}</p>
                <h3>Example deliverables</h3>
                <CheckList items={p.deliverables} />
                <ServiceLinks slugs={p.services} />
              </div>
            </article>
          </div>
        </div>
      </section>
      <CTA />
    </>
  )
}
