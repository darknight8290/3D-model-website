
import { useEffect, useRef, useState } from 'react'
import './showcase.css'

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

export const openShowcase = (mode: 'universe' | 'network') =>
  dispatchEvent(new CustomEvent('showcase', { detail: mode }))

const founder = (id: string) =>
  `https://res.cloudinary.com/k2adrkfy/image/upload/f_auto,q_auto,w_500/v1797919567/${id}.webp`

const founders = [
  founder('include-boys-also'),
  founder('generated-image-accourdiing-to-tech-porfolio-webis'),
]

const portals: Record<string, [string, string]> = {
  about: ['Our roots', '#c9a45c'],
  founders: ['Meet the founders', '#e2c284'],
  services: ['Services', '#7fbf9a'],
  work: ['Selected work', '#8fb2e6'],
  team: ['The team', '#e09a8a'],
  contact: ['Say hello', '#e2c284'],
}

const at = (i: number) => ({
  x: i < 5 ? 18 : 82,
  y: 10 + (i % 5) * 20,
})

export default function Showcase() {
  const [mode, setMode] = useState<'universe' | 'network' | null>(null)
  const [pick, setPick] = useState<number | null>(null)
  const [portal, setPortal] = useState<string | null>(null)

  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState('')

  const last = useRef('')

  // Load projects from MongoDB
  useEffect(() => {
    const controller = new AbortController()

    const fetchProjects = async () => {
      try {
        setProjectsLoading(true)
        setProjectsError('')

        const response = await fetch(`${API_URL}/api/projects`, {
          method: 'GET',
          signal: controller.signal,
        })

        const data: ProjectsResponse = await response.json()

        if (!response.ok || !data.ok) {
          throw new Error('Unable to load projects.')
        }

        setProjects(data.projects || [])
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return
        }

        setProjectsError(
          err instanceof Error
            ? err.message
            : 'Something went wrong.',
        )
      } finally {
        if (!controller.signal.aborted) {
          setProjectsLoading(false)
        }
      }
    }

    fetchProjects()

    return () => controller.abort()
  }, [])

  // Network nodes use the projects loaded from MongoDB
  const nodes: [string, string][] = [
    ['Brand Identity', 'Service'],
    ['Web Design', 'Service'],
    ['3D & Motion', 'Service'],
    ['Development', 'Service'],
    ...projects.map(
      (project): [string, string] => [
        project.title,
        `Project · ${project.tag}`,
      ],
    ),
    ['Design & Strategy', 'Founder'],
    ['Build & Motion', 'Founder'],
  ]

  useEffect(() => {
    const open = (event: Event) => {
      setPick(null)
      setMode((event as CustomEvent).detail)
    }

    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMode(null)
    }

    let timer = 0

    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting || last.current === target.id) return

          last.current = target.id
          setPortal(target.id)

          clearTimeout(timer)

          timer = window.setTimeout(() => setPortal(null), 1500)
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    )

    Object.keys(portals).forEach((id) => {
      const element = document.getElementById(id)
      if (element) seen.observe(element)
    })

    addEventListener('showcase', open)
    addEventListener('keydown', key)

    return () => {
      seen.disconnect()
      clearTimeout(timer)
      removeEventListener('showcase', open)
      removeEventListener('keydown', key)
    }
  }, [])

  const selectedProject =
    pick !== null && mode === 'universe'
      ? projects[pick]
      : undefined

  return (
    <>
      {portal && (
        <div
          key={portal}
          className="portal"
          style={{ ['--c' as string]: portals[portal][1] }}
          aria-hidden="true"
        >
          <i />
          <i />

          {portal === 'founders' && (
            <div className="arches">
              {founders.map((src) => (
                <img key={src} src={src} alt="" />
              ))}
            </div>
          )}

          <span>{portals[portal][0]}</span>
        </div>
      )}

      {mode && (
        <div
          className="show"
          role="dialog"
          aria-modal="true"
          aria-label={
            mode === 'universe'
              ? 'Project universe'
              : 'Creative network'
          }
          data-lenis-prevent
        >
          <button
            type="button"
            className="show-close"
            onClick={() => setMode(null)}
          >
            Close ×
          </button>

          {mode === 'universe' ? (
            <>
              {projectsLoading && (
                <p className="text-center text-white/60">
                  Loading projects...
                </p>
              )}

              {!projectsLoading && projectsError && (
                <p className="text-center text-red-400">
                  {projectsError}
                </p>
              )}

              {!projectsLoading &&
                !projectsError &&
                projects.length === 0 && (
                  <p className="text-center text-white/60">
                    No published projects available.
                  </p>
                )}

              {!projectsLoading && projects.length > 0 && (
                <div className={`orbit ${pick !== null ? 'paused' : ''}`}>
                  <div className="ring">
                    {projects.map((project, index) => (
                      <button
                        key={project._id}
                        type="button"
                        className={`panel p${index}`}
                        style={{
                          transform: `rotateY(${index * (360 / projects.length)}deg) translateZ(var(--depth))`,
                        }}
                        onClick={() => setPick(index)}
                      >
                        <b>
                          {String(index + 1).padStart(2, '0')}
                        </b>
                        {project.title}
                        <small>{project.tag}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="net">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                {nodes.map(([name], index) => (
                  <path
                    key={name}
                    className={pick === index ? 'on' : ''}
                    d={`M50 50Q50 ${at(index).y} ${at(index).x} ${at(index).y}`}
                  />
                ))}
              </svg>

              {nodes.map(([name, kind], index) => (
                <button
                  key={name}
                  type="button"
                  className={`node ${kind.split(' ')[0]}`}
                  style={{
                    left: `${at(index).x}%`,
                    top: `${at(index).y}%`,
                  }}
                  aria-pressed={pick === index}
                  onClick={() => setPick(index)}
                >
                  {name}
                </button>
              ))}

              <p className="core">
                {pick === null ? 'Tap a node' : nodes[pick][1]}
              </p>
            </div>
          )}

          {mode === 'universe' && selectedProject && (
            <article key={selectedProject._id} className="detail">
              <button
                type="button"
                onClick={() => setPick(null)}
              >
                ← Back
              </button>

              <h3>{selectedProject.title}</h3>

              <small>
                {selectedProject.tag} · {selectedProject.year}
              </small>

              <p>{selectedProject.brief}</p>
              <p>{selectedProject.approach}</p>
              <p>{selectedProject.result}</p>
            </article>
          )}
        </div>
      )}
    </>
  )
}
