import { LocalLink } from './LocalLink'
import { apiPath } from '../lib/hosting'
import { useEffect, useState, FormEvent } from 'react'
import {
  business,
  generalFaq,
  services,
  serviceBy,
  whatsapp,
} from '../lib/site'
import { InnerHero, Eyebrow, Faq, WhatsApp } from './Shared'
import { MessageCircle, Send } from 'lucide-react'
export function Contact() {
  const [selected, setSelected] = useState('general'),
    [pending, setPending] = useState(false),
    [notice, setNotice] = useState(''),
    [sent, setSent] = useState(false)
  const [delivery, setDelivery] = useState<boolean | null>(null),
    [draft, setDraft] = useState('')
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('service')
    if (q && serviceBy(q)) setSelected(q)
    const url = apiPath('status')
    if (!url) {
      setDelivery(false)
      return
    }
    fetch(url, { signal: AbortSignal.timeout(10000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setDelivery(Boolean(d?.contact)))
      .catch(() => setDelivery(false))
  }, [])
  function prepare(form: HTMLFormElement) {
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>
    const message = [
      'Hello Sentrobyte, I would like to discuss ' +
        (serviceBy(f.service)?.short || 'a technology requirement') +
        '.',
      f.message,
      'Name: ' + f.name,
      f.business ? 'Business: ' + f.business : '',
      'Email: ' + f.email,
      'Phone: ' + f.phone,
      'Preferred contact: ' + f.preferred,
    ]
      .filter(Boolean)
      .join('\n')
    setDraft(message)
    return { fields: f, message }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending) return
    const form = e.currentTarget
    const { fields } = prepare(form)
    const url = apiPath('contact')
    if (!url) {
      setDelivery(false)
      return
    }
    setSent(false)
    setNotice('')
    setPending(true)
    try {
      const r = await fetch(url, {
        method: 'POST',
        signal: AbortSignal.timeout(25000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      })
      const d = await r.json()
      if (!r.ok || d.accepted !== true || typeof d.id !== 'string' || !d.id.trim())
        throw new Error(
          d.error ||
            'Delivery could not be confirmed. Try again or use WhatsApp.',
        )
      setSent(true)
      setNotice('Your enquiry was received. Reference ' + d.id + '.')
      form.reset()
      setSelected('general')
      setDraft('')
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : 'Unable to reach the enquiry service. Your details are still here.',
      )
    } finally {
      setPending(false)
    }
  }
  return (
    <>
      <InnerHero
        tag="Contact Sentrobyte"
        title="Let’s talk technology."
        copy="Tell us where you are starting, what needs to change and which systems matter to your business."
        art="contact"
        crumb="Contact"
      />
      <section className="section pale" id="enquiry">
        <div className="wrap contact-layout">
          <aside>
            <Eyebrow>Service enquiries</Eyebrow>
            <h2>Start a conversation.</h2>
            <p>
              A short description of your environment, priorities and preferred
              contact method will help shape the discussion.
            </p>
            <div className="contact-channel">
              <MessageCircle />
              <h3>WhatsApp Business</h3>
              <WhatsApp
                className="text-link"
                message={serviceBy(selected)?.message}
                label="Open WhatsApp"
              />
            </div>
            {business.email && (
              <LocalLink href={'mailto:' + business.email}>
                {business.email}
              </LocalLink>
            )}
            {business.address && <address>{business.address}</address>}
          </aside>
          <form
            className="enquiry-form"
            onSubmit={submit}
            onChange={(e) => {
              if (notice) {
                setNotice('')
                setSent(false)
              }
              prepare(e.currentTarget)
            }}
          >
            <h2>Project enquiry</h2>
            <div className="form-grid">
              <label>
                Your name
                <input
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </label>
              <label>
                Business name <small>(optional)</small>
                <input
                  name="business"
                  autoComplete="organization"
                  maxLength={160}
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
              </label>
              <label>
                Phone number
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  required
                  minLength={7}
                  maxLength={32}
                  title="Include 7 to 15 digits, with an optional country code."
                  onInput={(e) => {
                    const el = e.currentTarget
                    el.setCustomValidity(
                      /^[+\d()\s.\-]+$/.test(el.value) &&
                        /^\d{7,15}$/.test(el.value.replace(/\D/g, ''))
                        ? ''
                        : 'Enter a phone number with 7 to 15 digits.',
                    )
                  }}
                />
              </label>
              <label className="wide">
                Service required
                <select
                  name="service"
                  required
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  <option value="general">General technology enquiry</option>
                  {services.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="wide">
                Message
                <textarea
                  name="message"
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  required
                  placeholder="Describe your current setup and what you would like to achieve."
                />
              </label>
              <fieldset className="wide">
                <legend>Preferred contact method</legend>
                <div className="radios">
                  {['Email', 'Phone', 'WhatsApp'].map((x, i) => (
                    <label key={x}>
                      <input
                        type="radio"
                        name="preferred"
                        value={x}
                        defaultChecked={i === 0}
                      />
                      {x}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
            {delivery === false && (
              <p className="form-note">
                Online delivery is not configured yet. Use WhatsApp to send your
                enquiry directly.
              </p>
            )}
            {notice && (
              <p className={sent ? 'form-success' : 'form-error'} role="status">
                {notice}
              </p>
            )}
            <div className="actions">
              <button
                type="submit"
                className="btn ink"
                disabled={pending || delivery !== true}
              >
                {pending ? 'Sending…' : 'Send enquiry'}
                <Send size={15} />
              </button>
              <LocalLink
                className="btn outline"
                href={whatsapp(draft || serviceBy(selected)?.message)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  const form = e.currentTarget.closest('form')!
                  if (!form.reportValidity()) {
                    e.preventDefault()
                    return
                  }
                  const { message } = prepare(form)
                  e.currentTarget.href = whatsapp(message)
                }}
              >
                Send via WhatsApp
              </LocalLink>
            </div>
          </form>
        </div>
      </section>
      <section className="section">
        <div className="wrap split faq-layout">
          <div>
            <Eyebrow>Enquiry FAQ</Eyebrow>
            <h2>Planning the first discussion.</h2>
          </div>
          <Faq items={generalFaq} />
        </div>
      </section>
    </>
  )
}

