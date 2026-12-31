
import { useEffect, useState } from 'react'
import { ArrowUpRight, Newspaper, Clock3 } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

interface Blog {
  _id: string
  title: string
  slug: string
  category: string
  excerpt: string
  coverImage: string
  author: string
  readTime: number
  publishedAt: string | null
}

export default function Blogs() {
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/api/blogs?limit=12`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Unable to load blogs.')
        }

        setBlogs(data.blogs || [])
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Something went wrong.',
        )
      } finally {
        setLoading(false)
      }
    }

    fetchBlogs()
  }, [])

  return (
    <section
      id="blogs"
      className="relative py-24 sm:py-32 px-5 sm:px-10 lg:px-16 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto">

        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <p className="text-[#C9943A] text-xs tracking-[0.3em] uppercase mb-4">
              Ideas & Insights
            </p>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white tracking-tight">
              Our <span className="text-[#C9943A]">Journal.</span>
            </h2>

            <p className="text-white/45 text-sm sm:text-base mt-5 max-w-xl leading-relaxed">
              Thoughts, ideas and perspectives on technology,
              creativity, design and digital experiences.
            </p>
          </div>

          <div className="flex items-center gap-2 text-white/40 text-sm">
            <Newspaper size={17} />
            <span>Latest Articles</span>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-20 text-center text-white/40">
            Loading articles...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="py-16 text-center">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && blogs.length === 0 && (
          <div className="py-20 text-center border border-white/10 rounded-2xl">
            <Newspaper
              size={35}
              className="mx-auto mb-4 text-[#C9943A]"
            />
            <h3 className="text-xl text-white mb-2">
              No articles yet
            </h3>
            <p className="text-sm text-white/40">
              New insights are coming soon.
            </p>
          </div>
        )}

        {/* Blog Cards */}
        {!loading && !error && blogs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
            {blogs.map((blog) => (
              <article
                key={blog._id}
                className="group bg-[#10151F] border border-white/[0.07] rounded-xl overflow-hidden hover:border-[#C9943A]/40 transition-all duration-500"
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden bg-[#080B12]">
                  {blog.coverImage ? (
                    <img
                      src={blog.coverImage}
                      alt={blog.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Newspaper
                        size={40}
                        className="text-white/20"
                      />
                    </div>
                  )}

                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md text-[#D5A34A] text-[10px] tracking-widest uppercase">
                      {blog.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center justify-between gap-3 text-xs text-white/35 mb-4">
                    <span>{blog.author}</span>

                    <span className="flex items-center gap-1.5">
                      <Clock3 size={13} />
                      {blog.readTime} min read
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-white leading-snug mb-3 group-hover:text-[#D5A34A] transition-colors">
                    {blog.title}
                  </h3>

                  <p className="text-sm text-white/45 leading-relaxed line-clamp-3">
                    {blog.excerpt}
                  </p>

                  <a
                    href={`/blogs/${blog.slug}`}
                    className="inline-flex items-center gap-2 mt-6 text-xs uppercase tracking-widest text-[#D5A34A] hover:text-white transition-colors"
                  >
                    Read Article
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </section>
  )
}
