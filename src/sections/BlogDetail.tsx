
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowLeft, Clock3, CalendarDays } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

interface Blog {
  title: string
  slug: string
  category: string
  excerpt: string
  content: string
  coverImage: string
  author: string
  readTime: number
  publishedAt: string | null
}

export default function BlogDetail() {
  const { slug } = useParams<{ slug: string }>()

  const [blog, setBlog] = useState<Blog | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/api/blogs/${slug}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Blog not found.')
        }

        setBlog(data.blog)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to load article.'
        )
      } finally {
        setLoading(false)
      }
    }

    if (slug) fetchBlog()
  }, [slug])

  if (loading) {
    return (
      <main className="min-h-screen bg-[#080B12] text-white flex items-center justify-center">
        Loading article...
      </main>
    )
  }

  if (error || !blog) {
    return (
      <main className="min-h-screen bg-[#080B12] text-white flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl mb-4">Article not found</h1>
        <p className="text-white/50 mb-8">{error}</p>
        <Link to="/" className="text-[#C9943A]">
          <ArrowLeft className="inline mr-2" size={18} />
          Back to Website
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#080B12] text-white">
      <article className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-24">

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-[#C9943A] transition-colors mb-12"
        >
          <ArrowLeft size={17} />
          Back to Website
        </Link>

        <div className="mb-8">
          <span className="text-xs uppercase tracking-[0.25em] text-[#C9943A]">
            {blog.category}
          </span>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight mt-5 mb-6">
            {blog.title}
          </h1>

          <p className="text-white/60 text-lg leading-relaxed">
            {blog.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-6 mt-8 text-sm text-white/50">
            <span>By {blog.author}</span>

            <span className="flex items-center gap-2">
              <Clock3 size={15} />
              {blog.readTime} min read
            </span>

            {blog.publishedAt && (
              <span className="flex items-center gap-2">
                <CalendarDays size={15} />
                {new Date(blog.publishedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>

        {blog.coverImage && (
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="w-full max-h-[520px] object-cover rounded-xl mb-12"
          />
        )}

        <div className="blog-content text-white/75 text-base sm:text-lg">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h2 className="text-3xl font-semibold text-white mt-12 mb-5">
                  {children}
                </h2>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl font-semibold text-white mt-10 mb-4">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xl font-semibold text-white mt-8 mb-3">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="leading-8 mb-6">{children}</p>
              ),
              strong: ({ children }) => (
                <strong className="text-white font-semibold">
                  {children}
                </strong>
              ),
              a: ({ children, href }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C9943A] underline underline-offset-4 hover:text-white"
                >
                  {children}
                </a>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-7 space-y-2 mb-6">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-7 space-y-2 mb-6">
                  {children}
                </ol>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-[#C9943A] pl-5 italic text-white/60 my-8">
                  {children}
                </blockquote>
              ),
              hr: () => (
                <hr className="border-white/10 my-10" />
              ),
              img: ({ src, alt }) => (
                <img
                  src={src}
                  alt={alt || ''}
                  loading="lazy"
                  className="rounded-xl w-full my-8"
                />
              ),
            }}
          >
            {blog.content}
          </ReactMarkdown>
        </div>

        <div className="border-t border-white/10 mt-16 pt-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[#C9943A] hover:text-white transition-colors"
          >
            <ArrowLeft size={17} />
            Back to Website
          </Link>
        </div>

      </article>
    </main>
  )
}
