import { useState } from 'react'
import { ServiceIcon } from './Icons'
import { NexusHero, NexusExplorer, type Slug } from './NexusHero'
import { localPath } from '../lib/hosting'
import { LocalLink } from './LocalLink'
import {
  Layers3,
  ShieldCheck,
  Cloud,
  Cpu,
  MessagesSquare,
  ScanLine,
  Blocks,
  BookOpen,
  CircuitBoard,
} from 'lucide-react'
import { CTA, Eyebrow, Faq, SectionHead, Steps } from './Shared'
import { editorial, generalFaq, processSteps } from '../lib/site'
import { Catalogue } from './Catalogue'
const capabilities = [
  {
    name: 'IT infrastructure',
    sub: 'Networks & systems',
    slug: 'network',
    Icon: Layers3,
  },
  {
    name: 'Cybersecurity',
    sub: 'Protection & resilience',
    slug: 'security',
    Icon: ShieldCheck,
  },
  {
    name: 'Cloud solutions',
    sub: 'Hosting & deployment',
    slug: 'cloud',
    Icon: Cloud,
  },
  {
    name: 'AI & automation',
    sub: 'Intelligent workflows',
    slug: 'automation',
    Icon: Cpu,
  },
]
const layers = [
  ['Infrastructure', 'hardware'],
  ['Security', 'security'],
  ['Cloud', 'cloud'],
  ['Applications', 'web'],
  ['Data', 'storage'],
  ['Business', 'consulting'],
] as const

export function Home() {
  const [division, setDivision] = useState<Slug>('network')
  return (
    <>
      <NexusHero current={division} />
      <section className="cap-band" aria-label="Core technology capabilities">
        <div className="wrap cap-grid">
          {capabilities.map(({ Icon, name, sub, slug }) => (
            <LocalLink href={'/services/' + slug} key={slug}>
              <span className="cap-icon">
                <Icon size={25} strokeWidth={1.5} />
              </span>
              <span>
                <strong>{name}</strong>
                <small>{sub}</small>
              </span>
            </LocalLink>
          ))}
        </div>
      </section>
      <NexusExplorer current={division} onSelect={setDivision} />
      <section className="section pale" id="expertise">
        <div className="wrap">
          <SectionHead
            tag="Our services"
            title="Connected technology services."
            copy="Ten service divisions bring your infrastructure, security and digital operations together."
          >
            <LocalLink href="/services" className="btn outline">
              View all services
            </LocalLink>
          </SectionHead>
          <Catalogue />
        </div>
      </section>
      <section className="section">
        <div className="wrap split why">
          <div className="feature-img">
            <img
              loading="lazy"
              src={localPath('/art/about.webp')}
              alt="Technology planning workspace with an infrastructure blueprint"
            />
          </div>
          <div>
            <Eyebrow>Why Sentrobyte</Eyebrow>
            <h2>Build. Secure. Manage. Modernize.</h2>
            <div className="architecture-chain">
              {layers.map(([title, slug]) => (
                <span key={title}>
                  <ServiceIcon name={slug} size={46} />
                  {title}
                </span>
              ))}
            </div>
            <p>
              Changes in one part of a business can affect everything around it.
              We plan for those connections, from the network beneath an
              application to the backup that protects its data.
            </p>
            <div className="reasons">
              {[
                [
                  ScanLine,
                  'Start with the environment',
                  'Review the existing setup, business dependencies and constraints.',
                ],
                [
                  Blocks,
                  'Design across disciplines',
                  'Consider infrastructure, access and applications in the same conversation.',
                ],
                [
                  BookOpen,
                  'Make ownership clear',
                  'Define handover, maintenance and recovery responsibilities.',
                ],
              ].map(([Icon, title, body]) => {
                const I = Icon as typeof ScanLine
                return (
                  <div key={String(title)}>
                    <I size={21} />
                    <div>
                      <h3>{String(title)}</h3>
                      <p>{String(body)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <LocalLink className="text-link" href="/about">
              About Sentrobyte
            </LocalLink>
          </div>
        </div>
      </section>
      <section className="section dark" id="process">
        <div className="wrap">
          <SectionHead
            tag="Our approach"
            title="From first conversation to handover."
          />
          <Steps items={processSteps} />
        </div>
      </section>
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>Technology expertise</Eyebrow>
            <h2>The platforms behind the plan.</h2>
            <p>
              We help teams manage business email, user accounts and
              permissions, support web applications, and keep networks, servers
              and backups running.
            </p>
            <LocalLink className="btn outline" href="/technologies">
              Explore technologies
            </LocalLink>
          </div>
          <div className="tech-cloud home-platforms">
            {[
              'Google Workspace',
              'Zoho Workplace',
              'Microsoft 365 administration',
              'Web application support',
            ].map((name) => (
              <span key={name} className="support-platform">
                {name}
              </span>
            ))}
            {[
              'Windows Server',
              'Ubuntu',
              'Sophos',
              'Synology NAS',
              'Proxmox',
              'AWS',
              'DigitalOcean',
              'React',
              'Python',
              'Node.js',
            ].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </div>
      </section>
      <section className="section pale">
        <div className="wrap">
          <SectionHead
            tag="Industries we support"
            title="Technology in business context."
          />
          <div className="industry-index">
            {editorial.industries.map((i) => (
              <LocalLink href={'/industries#' + i.slug} key={i.slug}>
                {i.title}
              </LocalLink>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <SectionHead tag="Sample solutions" title="Inside a project scope.">
            <LocalLink href="/projects" className="btn outline">
              Explore concept projects
            </LocalLink>
          </SectionHead>
          <div className="cards">
            {[
              editorial.projects[0],
              editorial.projects[3],
              editorial.projects[6],
            ].map((p) => (
              <LocalLink
                className="service-card"
                href={'/projects#' + p.slug}
                key={p.slug}
              >
                <div className="card-art">
                  <img
                    loading="lazy"
                    src={localPath('/art/' + p.art + '-small.webp')}
                    alt={p.title + ' concept architecture'}
                  />
                </div>
                <div className="card-body">
                  <span className="card-label">Concept project</span>
                  <h3>{p.title}</h3>
                  <p>{p.brief}</p>
                </div>
              </LocalLink>
            ))}
          </div>
        </div>
      </section>
      <section className="section dark partnership">
        <div className="wrap split">
          <div>
            <Eyebrow>Technology partnership</Eyebrow>
            <h2>Build. Secure. Manage. Modernize.</h2>
          </div>
          <div>
            <p>
              Bring us into a single project or discuss ongoing support. We can
              map how new work fits your existing suppliers, internal IT team
              and business priorities.
            </p>
            <LocalLink className="text-link" href="/contact">
              Discuss a working arrangement
            </LocalLink>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="wrap split faq-layout">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2>Before we begin.</h2>
          </div>
          <Faq items={generalFaq} />
        </div>
      </section>
      <div id="connect">
        <CTA title="Let’s connect your technology." />
      </div>
    </>
  )
}
