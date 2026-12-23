import { useState } from 'react'

// Sample answers: edit them to match how you really work.
const faqs = [
  ['How much does a project cost?', 'Every project is quoted after a short call, based on pages, features and motion. You get a clear written estimate before anything starts.'],
  ['How long does it take?', 'A focused website usually takes three to six weeks. Larger builds with 3D or custom motion take longer, and we agree the timeline up front.'],
  ['What is your process?', 'We listen, plan, design, build, then launch and support. Every step ends with your approval before the next begins.'],
  ['Do you work with clients outside India?', 'Yes. We work remotely and keep in touch with weekly check-ins across time zones.'],
  ['Do you offer support after launch?', 'Yes. We can look after updates, fixes and small changes after your site goes live.'],
]

export default function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="section-shell px-8 py-28 md:px-12">
      <div className="lux-panel">
        <p className="mb-6 text-xs uppercase tracking-[0.4em] text-gold">Questions</p>
        <h2 className="mb-14 max-w-xl font-display text-4xl font-light leading-tight md:text-5xl">Answers before you ask.</h2>
        <div className="space-y-3">
          {faqs.map(([q, a], i) => (
            <div key={q} className={`faq-item ${open === i ? 'is-open' : ''}`}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-5 text-left">
                <span className={`font-display text-2xl font-light transition-colors md:text-3xl ${open === i ? 'text-gold' : 'text-paper'}`}>{q}</span>
                <span className={`text-xl text-gold transition-transform duration-500 ${open === i ? 'rotate-45' : ''}`}>+</span>
              </button>
              <div className={`grid transition-all duration-500 ${open === i ? 'grid-rows-[1fr] pb-6 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                <p className="max-w-2xl overflow-hidden text-sm leading-relaxed text-paper/80">{a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
