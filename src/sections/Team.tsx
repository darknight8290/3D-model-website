
import { useEffect, useState } from 'react'

interface TeamMember {
  _id: string
  name: string
  role: string
  image: string
  bio?: string
  order: number
  isActive: boolean
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchTeam = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/api/team/public`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Unable to load team members.')
        }

        const data = await response.json()

        setMembers(
          Array.isArray(data.members)
            ? data.members.filter((member: TeamMember) => member.isActive)
            : [],
        )
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          setError(err.message || 'Something went wrong.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchTeam()

    return () => controller.abort()
  }, [])

  return (
    <section id="team" className="section-shell px-8 py-28 md:px-12">
      <div className="lux-panel mx-auto text-center">
        <p className="mb-6 text-xs uppercase tracking-[0.4em] text-gold">
          The team
        </p>

        <h2 className="mx-auto mb-14 max-w-xl font-display text-4xl font-light leading-tight md:text-5xl">
          A small team, fully focused.
        </h2>

        {loading && (
          <p className="py-12 text-sm text-mute">
            Loading our team...
          </p>
        )}

        {!loading && error && (
          <p className="py-12 text-sm text-red-400">
            {error}
          </p>
        )}

        {!loading && !error && members.length === 0 && (
          <p className="py-12 text-sm text-mute">
            Our team profiles are coming soon.
          </p>
        )}

        {!loading && !error && members.length > 0 && (
          <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <figure
                key={member._id}
                className="people-frame pointer-events-auto overflow-hidden rounded-sm border border-gold/25 p-2 text-left"
              >
                <div className="overflow-hidden rounded-sm">
                  <img
                    src={member.image}
                    alt={member.name}
                    loading="lazy"
                    decoding="async"
                    className="h-auto max-h-[420px] w-full object-contain object-center"
                  />
                </div>

                <figcaption className="px-3 py-5">
                  <p className="mb-2 text-xs uppercase tracking-[0.2em] text-gold">
                    {member.role}
                  </p>

                  <h3 className="font-display text-xl text-white">
                    {member.name}
                  </h3>

                  {member.bio && (
                    <p className="mt-3 text-sm leading-relaxed text-mute">
                      {member.bio}
                    </p>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <p className="mt-10 text-[10px] uppercase tracking-[0.35em] text-mute">
          Remote-first · Weekly check-ins · Clear communication
        </p>
      </div>
    </section>
  )
}
