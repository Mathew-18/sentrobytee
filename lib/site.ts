import business from '../config/business.json'
import catalogue from '../content/services.json'
import editorial from '../content/editorial.json'

export { business, editorial }
export const services = catalogue
export type Service = (typeof services)[number]
export const servicePath = (slug: string) => '/services/' + slug
export const serviceBy = (slug: string) => services.find((s) => s.slug === slug)
export const whatsapp = (
  message = 'Hello Sentrobyte, I would like to know more about your technology services.',
) =>
  'https://wa.me/' +
  business.whatsapp.replace(/\D/g, '') +
  '?text=' +
  encodeURIComponent(message)
export const nav = [
  ['Home', '/'],
  ['About', '/about'],
  ['Services', '/services'],
  ['Industries', '/industries'],
  ['Technologies', '/technologies'],
  ['Projects', '/projects'],
  ['Contact', '/contact'],
]
export const generalFaq = [
  {
    q: 'Where should we start if several systems need attention?',
    a: 'Start with the business interruption you want to prevent. Bring a short inventory and describe the people or systems affected. We can use that context to discuss immediate support and a longer-term plan.',
  },
  {
    q: 'Can we discuss an existing IT environment?',
    a: 'Yes. A service enquiry can cover an existing network, server, website or cloud environment. Tell us what you want to retain, what is changing and which constraints matter.',
  },
  {
    q: 'How is a project scoped?',
    a: 'We discuss the current setup, the intended outcome, dependencies and handover needs. A proposed scope can then define the work, exclusions, responsibilities and commercial terms.',
  },
  {
    q: 'How can I reach the team?',
    a: 'Include the service you are interested in and a short description of your requirement.',
    contactLinks: true,
  },
]
export const processSteps = [
  {
    title: 'Discover',
    body: 'Map workloads, people and business dependencies.',
  },
  {
    title: 'Plan',
    body: 'Agree priorities, ownership and the change window.',
  },
  {
    title: 'Design',
    body: 'Design the target state and agree how to validate it.',
  },
  {
    title: 'Implement',
    body: 'Stage changes, test the release and document the configuration.',
  },
  { title: 'Secure', body: 'Review access, hardening and recovery paths.' },
  {
    title: 'Support',
    body: 'Agree ongoing ownership, reviews and maintenance.',
  },
  {
    title: 'Optimize',
    body: 'Use operating evidence to prioritize the next improvement.',
  },
]
export const pageMeta: Record<string, [string, string]> = {
  privacy: [
    'Privacy Policy',
    'Read how preferences, enquiries and optional assistant messages are handled.',
  ],
  terms: [
    'Terms of Service',
    'Information about the website, example architectures and technology enquiries.',
  ],
  about: [
    'About Sentrobyte',
    'Meet the thinking behind Sentrobyte, a developing technology solutions and managed services business.',
  ],
  services: [
    'Technology services',
    'Explore ten connected IT service divisions, from managed support and network design to web applications and automation.',
  ],
  industries: [
    'Industries we support',
    'Explore business technology needs across nine industries and the services that can address them.',
  ],
  technologies: [
    'Our technology stack',
    'Explore the networking, server, storage, cloud, development and automation technologies involved in Sentrobyte services.',
  ],
  projects: [
    'Sample solutions',
    'Explore seven illustrative technology projects with example scopes, design decisions and deliverables.',
  ],
  contact: [
    'Contact our team',
    'Discuss a technology project, managed support requirement or quote with Sentrobyte through the enquiry form or WhatsApp.',
  ],
}
export function metaFor(path: string) {
  const service = path.startsWith('/services/') && serviceBy(path.split('/')[2])
  if (service)
    return {
      title: service.title + ' | Sentrobyte',
      description: service.summary,
      image: service.art,
    }
  const meta = pageMeta[path.slice(1)]
  return meta
    ? {
        title: meta[0] + ' | Sentrobyte',
        description: meta[1],
        image: (
          {
            about: 'about',
            services: 'network',
            industries: 'consulting',
            technologies: 'hardware',
            projects: 'servers',
            contact: 'contact',
            privacy: 'about',
            terms: 'about',
          } as Record<string, string>
        )[path.slice(1)],
      }
    : { ...business.seo, image: 'hero' }
}
