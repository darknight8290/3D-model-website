
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type UIEvent,
} from 'react'

import './cards.css'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:4000'

interface Project {
  _id: string
  title: string
  slug: string
  tag: string
  year: string
  brief: string
  approach: string
  result: string
  imageUrl: string
  order: number
  isFeatured: boolean
}

interface ProjectsResponse {
  ok: boolean
  total: number
  projects: Project[]
}

// Cards slide sideways and pile up on the left, like a deck.
export default function Work() {
  const box = useRef<HTMLDivElement>(null)

  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch published projects from MongoDB
  useEffect(() => {
    const controller = new AbortController()

    const fetchProjects = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_URL}/api/projects`,
          {
            method: 'GET',
            signal: controller.signal,
          },
        )

        const data: ProjectsResponse = await response.json()

        if (!response.ok || !data.ok) {
          throw new Error('Unable to load projects.')
        }

        setProjects(data.projects || [])
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchProjects()

    return () => {
      controller.abort()
    }
  }, [])

  const cards = useCallback(
    () =>
      Array.from(
        box.current?.querySelectorAll<HTMLElement>('.stack-card') || [],
      ),
    [],
  )

  const step = useCallback(() => {
    const firstCard = cards()[0]

    return firstCard ? firstCard.offsetWidth + 4 : 0
  }, [cards])

  const move = (dir: number) => {
    const distance = step()

    if (!box.current || !distance) return

    box.current.scrollBy({
      left: dir * distance,
      behavior: 'smooth',
    })
  }

  // A card shrinks a little as the next one slides over it
  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const width = step()

    if (!width) return

    const x = event.currentTarget.scrollLeft

    cards().forEach((card, index) => {
      card.style.setProperty(
        '--cover',
        String(Math.min(1, Math.max(0, x / width - index))),
      )
    })
  }

  return (
    <section
      id="work"
      className="section-shell px-5 py-32 md:px-12"
    >
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-10 font-display text-5xl md:text-7xl">
          Selected work
        </h2>

        {/* Loading */}
        {loading && (
          <p className="py-12 text-center text-white/50">
            Loading projects...
          </p>
        )}

        {/* Error */}
        {!loading && error && (
          <p className="py-12 text-center text-red-400">
            {error}
          </p>
        )}

        {/* Empty projects */}
        {!loading && !error && projects.length === 0 && (
          <p className="py-12 text-center text-white/50">
            No projects available right now.
          </p>
        )}

        {/* Dynamic Projects */}
        {!loading && !error && projects.length > 0 && (
          <>
            <div
              ref={box}
              className="stack"
              onScroll={onScroll}
              data-lenis-prevent-horizontal
            >
              <div className="stack-track">
                {projects.map((project, index) => (
                  <article
                    key={project._id}
                    className={`stack-card themed tone-${index % 4}`}
                    style={{ '--i': index } as CSSProperties}
                  >
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      loading="lazy"
                    />

                    <div className="stack-body">
                      <p className="flex justify-between text-sm font-semibold text-gold">
                        <span>{project.tag}</span>
                        <span>{project.year}</span>
                      </p>

                      <h3 className="mt-1 font-display text-3xl md:text-4xl">
                        {project.title}
                      </h3>

                      <dl className="mt-3 space-y-2 text-sm leading-snug">
                        {(
                          [
                            ['The brief', project.brief],
                            ['What we did', project.approach],
                            ['The result', project.result],
                          ] as const
                        ).map(([label, value]) => (
                          <div key={label}>
                            <dt className="font-semibold text-gold">
                              {label}
                            </dt>

                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </article>
                ))}

                <span
                  className="stack-end"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Navigation */}
            <div className="stack-nav">
              <button
                type="button"
                aria-label="Previous project"
                onClick={() => move(-1)}
              >
                ←
              </button>

              <button
                type="button"
                aria-label="Next project"
                onClick={() => move(1)}
              >
                →
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
