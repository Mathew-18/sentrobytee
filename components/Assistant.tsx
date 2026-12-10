import { LocalLink } from './LocalLink'
import { apiPath } from '../lib/hosting'
import { useEffect, useRef, useState, FormEvent } from 'react'
import { Bot, X, Send, MessageCircle } from 'lucide-react'
import { services, serviceBy, whatsapp } from '../lib/site'
type Msg = {
  role: 'user' | 'assistant'
  content: string
  service?: string | null
}
const starters = [
  ['I need IT support.', 'support'],
  ['I want to set up an office network.', 'network'],
  ['I need firewall and cybersecurity solutions.', 'security'],
  ['I want a business website.', 'web'],
  ['I need cloud server hosting.', 'cloud'],
  ['I am interested in AI automation.', 'automation'],
]
export function Assistant() {
  const [open, setOpen] = useState(false),
    [status, setStatus] = useState<'checking' | 'live' | 'offline'>('checking')
  const [messages, setMessages] = useState<Msg[]>([]),
    [input, setInput] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const [chosen, setChosen] = useState(''),
    [expanded, setExpanded] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null),
    close = useRef<HTMLButtonElement>(null),
    log = useRef<HTMLDivElement>(null),
    field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!open) return
    let active = true
    setStatus('checking')
    close.current?.focus()
    const statusUrl = apiPath('status')
    if (!statusUrl) setStatus('offline')
    else
      fetch(statusUrl, { signal: AbortSignal.timeout(10000) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (active) setStatus(d?.ai ? 'live' : 'offline')
        })
        .catch(() => {
          if (active) setStatus('offline')
        })
    function esc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('keydown', esc)
    return () => {
      active = false
      document.removeEventListener('keydown', esc)
    }
  }, [open])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, busy, error, chosen])
  async function ask(text: string, slug = '') {
    if (busy || !text.trim()) return
    if (slug) setChosen(slug)
    const chatUrl = apiPath('chat')
    if (status !== 'live' || !chatUrl) return
    const history: Msg[] = [...messages, { role: 'user', content: text.trim() }]
    setMessages(history)
    setInput('')
    setBusy(true)
    setError('')
    try {
      const res = await fetch(chatUrl, {
        method: 'POST',
        signal: AbortSignal.timeout(45000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history
            .slice(-8)
            .map(({ role, content }) => ({ role, content })),
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.answer)
        throw new Error(
          data.error || 'The assistant could not answer. Please try again.',
        )
      setMessages([
        ...history,
        { role: 'assistant', content: data.answer, service: data.service },
      ])
      if (data.service) setChosen(data.service)
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to reach the assistant.',
      )
      setInput(text)
    } finally {
      setBusy(false)
    }
  }
  const current = serviceBy(chosen)
  function submit(e: FormEvent) {
    e.preventDefault()
    void ask(input)
  }
  function hide() {
    setOpen(false)
    trigger.current?.focus()
  }
  return (
    <div className="assistant">
      {open && (
        <section
          className="chat-panel"
          role="dialog"
          aria-label="Sentrobyte AI Assistant"
        >
          <header>
            <span className="bot-symbol">
              <Bot size={22} />
            </span>
            <strong>Sentrobyte AI Assistant</strong>
            <button ref={close} aria-label="Close assistant" onClick={hide}>
              <X size={19} />
            </button>
          </header>
          <div className="chat-log" ref={log} aria-live="polite">
            <p>
              Hello! I’m Sentrobyte AI Assistant. How can I help you with your
              technology requirements today?
            </p>
            {status === 'checking' && <p>Checking assistant availability…</p>}
            {status === 'offline' && (
              <p className="notice">
                AI chat is unavailable. Browse a service below or contact the
                team on WhatsApp.
              </p>
            )}
            {!messages.length && status !== 'checking' && (
              <div className="prompts">
                {starters.slice(0, expanded ? 6 : 3).map(([q, s]) => (
                  <button key={s} onClick={() => ask(q, s)}>
                    {q}
                  </button>
                ))}
                {!expanded && (
                  <button onClick={() => setExpanded(true)}>More topics</button>
                )}
                <LocalLink href={whatsapp()} target="_blank" rel="noreferrer">
                  Speak with the team
                </LocalLink>
              </div>
            )}
            {status === 'offline' && current && (
              <div className="reply">
                <strong>{current.title}</strong>
                <p>{current.summary}</p>
                <LocalLink href={'/services/' + chosen}>
                  Explore service
                </LocalLink>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={'reply ' + m.role}>
                <small>{m.role === 'user' ? 'You' : 'Sentrobyte AI'}</small>
                <p>{m.content}</p>
                {m.service && services.some((s) => s.slug === m.service) && (
                  <LocalLink href={'/services/' + m.service}>
                    Explore {serviceBy(m.service)?.short}
                  </LocalLink>
                )}
              </div>
            ))}
            {busy && <p>Preparing a reply…</p>}
            {error && (
              <p role="alert" className="notice">
                {error}
              </p>
            )}
          </div>
          <div className="chat-foot">
            {status === 'live' && (
              <form onSubmit={submit}>
                <input
                  ref={field}
                  aria-label="Message the assistant"
                  placeholder="Ask about a service…"
                  maxLength={1500}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button
                  disabled={busy || !input.trim()}
                  aria-label="Send message"
                >
                  <Send size={17} />
                </button>
              </form>
            )}
            <div>
              <LocalLink href="/services">Service directory</LocalLink>
              <LocalLink
                href={whatsapp(current?.message)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={14} />
                WhatsApp
              </LocalLink>
            </div>
          </div>
        </section>
      )}
      <button
        ref={trigger}
        className="chat-toggle"
        aria-label={
          open
            ? 'Close Sentrobyte AI Assistant'
            : 'Open Sentrobyte AI Assistant'
        }
        aria-expanded={open}
        onClick={() => (open ? hide() : setOpen(true))}
      >
        {open ? <X size={21} /> : <Bot size={23} />}
        <span>AI Assistant</span>
      </button>
    </div>
  )
}
