const img = (id: string) => `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_700/${id}`

// Edit the role and text to match the real founders.
const founders = [
  { src: img('v1797919567/include-boys-also.webp'), role: 'Design & Strategy', text: 'Leads the brand thinking and every visual decision, from the first sketch to the final polish.' },
  { src: img('v1797919567/generated-image-accourdiing-to-tech-porfolio-webis.webp'), role: 'Build & Motion', text: 'Leads the build, from motion and 3D to performance, so every site feels as good as it looks.' },
]

export default function Founders() {
  return (
    <section id="founders" className="section-shell px-8 py-28 md:px-12">
      <div className="lux-panel mx-auto text-center">
        <p className="mb-6 text-xs uppercase tracking-[0.4em] text-gold">Founders</p>
        <h2 className="mx-auto mb-16 max-w-xl font-display text-4xl font-light leading-tight md:text-5xl">The people behind it.</h2>

        <div className="mx-auto grid max-w-3xl gap-x-20 gap-y-16 md:grid-cols-2">
          {founders.map((f, i) => (
            <div key={f.role} className="flex flex-col items-center">
              <figure className="people-frame pointer-events-auto w-44 rounded-t-full border border-gold/30 p-2 sm:w-52">
                <div className="overflow-hidden rounded-t-full">
                  <img src={f.src} alt={`Founder, ${f.role}`} loading="lazy" decoding="async" className="aspect-[3/4] w-full object-cover object-top" />
                </div>
              </figure>
              <p className="mt-8 text-[10px] uppercase tracking-[0.35em] text-gold">Founder 0{i + 1}</p>
              <h3 className="mt-3 font-display text-3xl font-light">{f.role}</h3>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-paper/75">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}   