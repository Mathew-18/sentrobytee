import { LocalLink } from './LocalLink'
import { WhatsApp, Eyebrow } from './Shared'
const policies = {
  privacy: [
    [
      'Information you choose to share',
      'The enquiry form asks for your name, business, email, phone, service requirement, message and preferred contact method. Use it for business enquiries and leave out credentials and sensitive records.',
    ],
    [
      'How enquiries are handled',
      'When online delivery is available, the configured backend sends the form to a business receiver or stores it in the enquiry database. Selecting WhatsApp opens a prepared message. You review and send it in WhatsApp.',
    ],
    [
      'Assistant and local preferences',
      'When AI is enabled, your question and recent chat context are sent through the backend to the configured model provider. The service guide works locally when AI is unavailable. If you pause visual effects, the site remembers that choice for this browser tab.',
    ],
    [
      'Hosting and requests',
      'Hosting and connected services may process technical request information such as IP addresses. Contact Sentrobyte through the published WhatsApp channel about information you have shared.',
    ],
  ],
  terms: [
    [
      'Using this site',
      'Use these pages to explore technology services, compare possible scopes and contact Sentrobyte. The diagrams, labs and project concepts illustrate how systems can work.',
    ],
    [
      'Service engagements',
      'Availability, scope, fees, responsibilities and delivery arrangements are agreed separately with the team. Sending an enquiry starts a conversation.',
    ],
    [
      'Illustrations and technical information',
      'Demonstrations use sample states. Confirm requirements, permissions, backups and operational constraints with the responsible team before changing a production system.',
    ],
    [
      'External services',
      'Links may take you to WhatsApp or other configured providers. Those services apply their own terms. Please contact Sentrobyte with questions about this site.',
    ],
  ],
}
export function Legal({ kind }: { kind: 'terms' | 'privacy' }) {
  return (
    <article className="section legal wrap">
      <Eyebrow>Website information</Eyebrow>
      <h1>{kind === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}</h1>
      {policies[kind].map(([t, p]) => (
        <section key={t}>
          <h2>{t}</h2>
          <p>{p}</p>
        </section>
      ))}
      <WhatsApp />
      <LocalLink href="/contact" className="text-link">
        Contact Sentrobyte
      </LocalLink>
    </article>
  )
}
