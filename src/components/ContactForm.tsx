import { useState, type FormEvent } from 'react'
import './contactform.css'

// Put your real details here. WhatsApp: country code + number, digits only (for India, 91 then 10 digits).
export const EMAIL = 'hello@markesha.com'
export const WHATSAPP = ''
// local computer uses the local backend; the live site uses the Render backend
const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : 'https://threed-model-website-backend.onrender.com')).replace(/\/$/, '')

const field = 'letter-field'

export default function ContactForm() {
  const [status, setStatus] = useState('')
  const [flying, setFlying] = useState(false)

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (flying) return
    const form = e.currentTarget
    const data = new FormData(form)
    const viaWhatsApp = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'whatsapp'
    const text = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nBudget: ${data.get('budget') || 'Not sure yet'}\n\n${data.get('message')}`
    if (viaWhatsApp) {
      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
      setStatus('WhatsApp is opening. Press send there to finish.')
      return
    }

    setFlying(true)
    setStatus('Your letter is on its way…')
    // let the bird finish its flight even when the server answers quickly
    const flight = new Promise((done) => window.setTimeout(done, 3200))
    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      })
      const result = await response.json().catch(() => ({}))
      await flight
      if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.')
      form.reset()
      setStatus('Thank you! Your message has been sent.')
    } catch (error) {
      await flight
      // TypeError means the server could not be reached at all
      setStatus(error instanceof Error && !(error instanceof TypeError) ? error.message : 'Could not reach the server. Please try again.')
    } finally {
      setFlying(false)
    }
  }

  return (
    <div className="contact-fade letter-wrap">
      <form onSubmit={send} className={`letter pointer-events-auto ${flying ? 'taken' : ''}`}>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <p className="letter-title">Write us a letter</p>
        <label>Hello, my name is<input className={field} name="name" minLength={2} maxLength={80} placeholder="your name" required /></label>
        <label>Reach me at<input className={field} name="email" type="email" placeholder="your email" required /></label>
        <label className="wide">My budget is<input className={field} name="budget" maxLength={50} placeholder="optional" /></label>
        <label className="wide">I would love to build<textarea className={field} name="message" minLength={10} maxLength={2000} rows={3} placeholder="tell us about your project" required /></label>
        <div className="wide flex flex-wrap justify-center gap-4">
          <button className="pill" type="submit" value="email" disabled={flying}>Send with the bird</button>
          {WHATSAPP && <button className="pill" type="submit" value="whatsapp">Send on WhatsApp</button>}
        </div>
      </form>
      {flying && (
        <svg className="bird" viewBox="0 0 90 70" aria-hidden="true">
          <path className="wing" d="M38 30Q22 0 6 8q16 8 22 28z" fill="#cfc8b8" />
          <path d="M6 40l18-9q26-8 36 5l14 2-13 6Q46 56 26 45z" fill="#f4f1ea" />
          <circle cx="62" cy="36" r="2" fill="#141008" />
          <g className="mail"><path d="M62 43h22v15H62z" fill="#e2c284" /><path d="M62 43l11 9 11-9" fill="none" stroke="#6b5230" /></g>
        </svg>
      )}
      <p aria-live="polite" className="mt-3 text-center text-xs text-gold">{status}</p>
    </div>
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