const img = (id: string) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_900/${id}`
const photos = [img('v1797919567/include-boys-also_2.webp'), img('v1797919568/include-boys-also_3.webp')]

export default function Team() {
  return (
    <section id="team" className="section-shell px-8 py-28 md:px-12">
      <div className="lux-panel mx-auto text-center">
        <p className="mb-6 text-xs uppercase tracking-[0.4em] text-gold">The team</p>
        <h2 className="mx-auto mb-14 max-w-xl font-display text-4xl font-light leading-tight md:text-5xl">A small team, fully focused.</h2>

        <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2">
          {photos.map((src, i) => (
            <figure key={src} className="people-frame pointer-events-auto rounded-sm border border-gold/25 p-2">
              <div className="overflow-hidden rounded-sm">
                <img src={src} alt={`The MarkexaIndia team, photo ${i + 1}`} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover object-top" />
              </div>
            </figure>
          ))}
        </div>

        <p className="mt-10 text-[10px] uppercase tracking-[0.35em] text-mute">Remote-first · Weekly check-ins · Clear communication</p>
      </div>
    </section>
  )
} 