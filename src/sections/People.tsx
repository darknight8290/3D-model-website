const img = (id: string) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_900/${id}`

const founders = [
  img('v1797919567/include-boys-also.webp'),
  img('v1797919567/generated-image-accourdiing-to-tech-porfolio-webis.webp'),
]
const team = [
  img('v1797919567/include-boys-also_2.webp'),
  img('v1797919568/include-boys-also_3.webp'),
]

export default function People() {
  return (
    <section id="team" className="section-shell px-8 py-32 md:px-12">
      <div className="lux-panel">
        <p className="mb-6 text-xs uppercase tracking-[0.4em] text-gold">The people</p>
        <h2 className="mb-12 max-w-xl font-display text-4xl font-light leading-tight md:text-5xl">Grown by a small team.</h2>

        <div className="grid items-end gap-12 lg:grid-cols-[auto_1fr]">
          <div>
            <p className="mb-5 text-[10px] uppercase tracking-[0.35em] text-mute">Founders</p>
            <div className="flex gap-4">
              {founders.map((src, i) => (
                <figure key={src} className="people-frame pointer-events-auto w-32 overflow-hidden rounded-t-full border border-gold/30 sm:w-40">
                  <img src={src} alt={`Founder ${i + 1}`} loading="lazy" className="aspect-[3/4] w-full object-cover object-top" />
                </figure>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-5 text-[10px] uppercase tracking-[0.35em] text-mute">The team</p>
            <div className="grid max-w-xl grid-cols-2 gap-4">
              {team.map((src, i) => (
                <figure key={src} className="people-frame pointer-events-auto overflow-hidden rounded-sm border border-gold/25">
                  <img src={src} alt={`Team photo ${i + 1}`} loading="lazy" className="aspect-[4/3] w-full object-cover object-top" />
                </figure>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
