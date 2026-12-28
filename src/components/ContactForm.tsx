import { useState, type FormEvent } from 'react'

export const EMAIL = 'hello@markesha.com'
export const WHATSAPP = ''
// local computer uses the local backend; the live site uses the Render backend
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : 'https://threed-model-website-backend.onrender.com')

const field = 'w-full border-b border-white/20 bg-transparent py-3 text-sm text-paper outline-none placeholder:text-mute focus:border-gold'

export default function ContactForm() {
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setSending(true)
    setStatus('Sending…')
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      const data = await res.json()
      if (res.ok) {
        form.reset()
        setStatus('Email sent successfully! We will get back to you soon.')
      } else {
        setStatus(data.error)
      }
    } catch {
      setStatus('Could not send. Please try again.')
    }
    setSending(false)
  }

  return (
    <form onSubmit={send} className="contact-fade pointer-events-auto mt-12 grid w-full max-w-xl gap-4 text-left md:grid-cols-2">
      {/* honeypot: people can't see this, bots fill it in */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
      <input className={field} name="name" placeholder="Your name" aria-label="Your name" required />
      <input className={field} name="email" type="email" placeholder="Your email" aria-label="Your email" required />
      <input className={`${field} md:col-span-2`} name="budget" placeholder="Budget (optional)" aria-label="Budget" />
      <textarea className={`${field} md:col-span-2`} name="message" rows={3} placeholder="Tell us about your project" aria-label="Message" required />
      <div className="flex justify-center md:col-span-2">
        <button className="pill" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
      </div>
      <p aria-live="polite" className="text-center text-xs text-gold md:col-span-2">{status}</p>
    </form>
  )
}

export function WhatsAppButton() {
  if (!WHATSAPP) return null
  return (
    <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" className="pill fixed bottom-6 left-6 z-40 bg-ink/70 text-paper">
      WhatsApp
    </a>
  )
}