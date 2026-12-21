import { useState, type FormEvent } from 'react'

// Put your real details here. WhatsApp: country code + number, digits only (for India, 91 then 10 digits).
export const EMAIL = 'hello@markesha.com'
export const WHATSAPP = ''

const field = 'w-full border-b border-white/20 bg-transparent py-3 text-sm text-paper outline-none placeholder:text-mute focus:border-gold'

export default function ContactForm() {
  const [status, setStatus] = useState('')

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const viaWhatsApp = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'whatsapp'
    const text = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nBudget: ${data.get('budget') || 'Not sure yet'}\n\n${data.get('message')}`
    if (viaWhatsApp) window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
    else window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('New project enquiry')}&body=${encodeURIComponent(text)}`
    setStatus(viaWhatsApp ? 'WhatsApp is opening. Press send there to finish.' : 'Your email app is opening. Press send there to finish.')
  }

  return (
    <form onSubmit={send} className="contact-fade pointer-events-auto mt-12 grid w-full max-w-xl gap-4 text-left md:grid-cols-2">
      <input className={field} name="name" placeholder="Your name" aria-label="Your name" required />
      <input className={field} name="email" type="email" placeholder="Your email" aria-label="Your email" required />
      <input className={`${field} md:col-span-2`} name="budget" placeholder="Budget (optional)" aria-label="Budget" />
      <textarea className={`${field} md:col-span-2`} name="message" rows={3} placeholder="Tell us about your project" aria-label="Message" required />
      <div className="flex flex-wrap justify-center gap-4 md:col-span-2">
        <button className="pill" type="submit" value="email">Send by email</button>
        {WHATSAPP && <button className="pill" type="submit" value="whatsapp">Send on WhatsApp</button>}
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