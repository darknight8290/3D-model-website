
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Newspaper,
  RefreshCw,
  Plus,
  Save,
  Trash2,
  LoaderCircle,
  AlertTriangle,
  Pencil,
  Search,
  Eye,
  EyeOff,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

interface Blog {
  _id: string
  title: string
  slug: string
  category: string
  excerpt: string
  content: string
  coverImage: string
  author: string
  readTime: number
  isPublished: boolean
  publishedAt: string | null
  order: number
}

interface BlogForm {
  title: string
  slug: string
  category: string
  excerpt: string
  content: string
  coverImage: string
  author: string
  readTime: number | ''
  isPublished: boolean
  order: number | ''
}

const emptyForm: BlogForm = {
  title: '',
  slug: '',
  category: '',
  excerpt: '',
  content: '',
  coverImage: '',
  author: 'Admin',
  readTime: 5,
  isPublished: false,
  order: 0,
}

export default function Blogs() {
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<BlogForm>(emptyForm)
  const [search, setSearch] = useState('')

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [blogToDelete, setBlogToDelete] = useState<Blog | null>(null)

  const fetchBlogs = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `${API_URL}/api/admin/blogs?search=${encodeURIComponent(search)}`,
        {
          method: 'GET',
          credentials: 'include',
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to load blogs.')
      }

      setBlogs(data.blogs || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    fetchBlogs()
  }, [fetchBlogs])

  const updateField = (
    field: keyof BlogForm,
    value: string | number | boolean,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const handleTitleChange = (value: string) => {
    setForm((previous) => ({
      ...previous,
      title: value,
      slug: value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
    }))
  }

  const openCreateForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleEditBlog = (blog: Blog) => {
    setEditingId(blog._id)

    setForm({
      title: blog.title || '',
      slug: blog.slug || '',
      category: blog.category || '',
      excerpt: blog.excerpt || '',
      content: blog.content || '',
      coverImage: blog.coverImage || '',
      author: blog.author || 'Admin',
      readTime: blog.readTime ?? 5,
      isPublished: blog.isPublished ?? false,
      order: blog.order ?? 0,
    })

    setShowForm(true)
    setError('')
    setSuccess('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const handleSubmitBlog = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const blogPayload = {
        ...form,
        readTime: form.readTime === '' ? 5 : form.readTime,
        order: form.order === '' ? 0 : form.order,
      }

      const isEditing = editingId !== null

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/admin/blogs/${editingId}`
          : `${API_URL}/api/admin/blogs`,
        {
          method: isEditing ? 'PATCH' : 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(blogPayload),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          (isEditing ? 'Unable to update blog.' : 'Unable to create blog.'),
        )
      }

      setSuccess(
        isEditing
          ? 'Blog updated successfully.'
          : 'Blog created successfully.',
      )

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)

      await fetchBlogs()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  const openDeleteModal = (blog: Blog) => {
    setBlogToDelete(blog)
    setShowDeleteModal(true)
    setError('')
    setSuccess('')
  }

  const closeDeleteModal = () => {
    if (deletingId) return

    setShowDeleteModal(false)
    setBlogToDelete(null)
  }

  const handleDeleteBlog = async () => {
    if (!blogToDelete) return

    const blog = blogToDelete

    setDeletingId(blog._id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}/api/admin/blogs/${blog._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to delete blog.')
      }

      setBlogs((previous) =>
        previous.filter((item) => item._id !== blog._id),
      )

      setSuccess(`"${blog.title}" deleted successfully.`)
      setShowDeleteModal(false)
      setBlogToDelete(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete blog.')
    } finally {
      setDeletingId(null)
    }
  }

  const handleTogglePublish = async (blog: Blog) => {
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}/api/admin/blogs/${blog._id}`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            isPublished: !blog.isPublished,
          }),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to update blog.')
      }

      setSuccess(
        blog.isPublished
          ? 'Blog moved to drafts.'
          : 'Blog published successfully.',
      )

      await fetchBlogs()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update blog.')
    }
  }

  useEffect(() => {
    if (!showDeleteModal) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deletingId) {
        closeDeleteModal()
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [showDeleteModal, deletingId])

  return (
    <section>
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-[#C9943A] text-xs tracking-[0.25em] uppercase mb-2">
            Content Management
          </p>

          <h2 className="text-2xl sm:text-3xl font-semibold">Blogs</h2>

          <p className="text-sm text-white/40 mt-2">
            Create and manage your website articles.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchBlogs}
            disabled={loading || saving || deletingId !== null}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-white/65 hover:text-white hover:bg-white/[0.05] text-sm disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C9943A] text-[#080B12] font-semibold hover:bg-[#D5A34A] text-sm"
          >
            <Plus size={16} />
            Add Blog
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div
          role="alert"
          className="p-4 mb-5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="p-4 mb-5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm"
        >
          {success}
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6">
        <Search
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search blogs by title or category..."
          className="w-full bg-[#10151F] border border-white/[0.08] rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
        />
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitBlog}
          className="bg-[#10151F] border border-white/[0.08] rounded-xl p-5 sm:p-7 mb-7"
        >
          <div className="mb-7">
            <p className="text-[#C9943A] text-xs tracking-[0.2em] uppercase mb-2">
              Content Management
            </p>

            <h3 className="text-xl font-semibold">
              {editingId ? 'Edit Blog' : 'Create Blog'}
            </h3>

            <p className="text-sm text-white/40 mt-1">
              Add your article details below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm text-white/65 mb-2">
                Blog Title *
              </label>
              <input
                required
                maxLength={200}
                value={form.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="Enter blog title"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Blog Slug *
              </label>
              <input
                required
                value={form.slug}
                onChange={(event) => updateField('slug', event.target.value)}
                placeholder="blog-title"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Category *
              </label>
              <input
                required
                value={form.category}
                onChange={(event) => updateField('category', event.target.value)}
                placeholder="Technology, Design, Business..."
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Author
              </label>
              <input
                value={form.author}
                onChange={(event) => updateField('author', event.target.value)}
                placeholder="Author name"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Cover Image URL
              </label>
              <input
                type="url"
                value={form.coverImage}
                onChange={(event) => updateField('coverImage', event.target.value)}
                placeholder="https://example.com/blog-image.jpg"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Blog Excerpt *
              </label>
              <textarea
                required
                maxLength={500}
                rows={3}
                value={form.excerpt}
                onChange={(event) => updateField('excerpt', event.target.value)}
                placeholder="Write a short introduction for your blog..."
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A] resize-y"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Full Blog Content *
              </label>
              <textarea
                required
                rows={12}
                value={form.content}
                onChange={(event) => updateField('content', event.target.value)}
                placeholder="Write your complete blog article here..."
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A] resize-y leading-relaxed"
              />
              <p className="text-xs text-white/30 mt-2">
                Plain text for now. Rich text editing can be added later.
              </p>
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Reading Time (minutes)
              </label>
              <input
                type="number"
                min={1}
                value={form.readTime}
                onChange={(event) => {
                  const value = event.target.value
                  updateField('readTime', value === '' ? '' : Number(value))
                }}
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(event) => {
                  const value = event.target.value
                  updateField('order', value === '' ? '' : Number(value))
                }}
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div className="flex items-center">
              <label className="flex items-center gap-3 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) => updateField('isPublished', event.target.checked)}
                  className="accent-[#C9943A] w-4 h-4"
                />
                Publish Blog
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-7 pt-6 border-t border-white/[0.07]">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C9943A] text-[#080B12] font-semibold text-sm hover:bg-[#D5A34A] disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving
                ? 'Saving...'
                : editingId
                  ? 'Update Blog'
                  : 'Save Blog'}
            </button>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="px-6 py-3 rounded-lg border border-white/10 text-white/60 text-sm hover:bg-white/[0.05]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Blog Count */}
      <div className="bg-[#10151F] border border-white/[0.07] rounded-xl p-5 mb-6">
        <p className="text-sm text-white/45 mb-2">Total Blogs</p>
        <h3 className="text-3xl font-semibold">{blogs.length}</h3>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center text-white/45">
          Loading blogs...
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && blogs.length === 0 && (
        <div className="bg-[#10151F] border border-dashed border-white/10 rounded-xl py-16 px-5 text-center">
          <Newspaper size={32} className="mx-auto mb-4 text-[#C9943A]" />
          <h3 className="text-lg font-semibold mb-2">No blogs found</h3>
          <p className="text-sm text-white/40">
            Your blog collection is currently empty.
          </p>
        </div>
      )}

      {/* Blogs List */}
      {!loading && !error && blogs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {blogs.map((blog) => (
            <article
              key={blog._id}
              className="overflow-hidden rounded-xl bg-[#10151F] border border-white/[0.07]"
            >
              <div className="h-48 bg-[#080B12] overflow-hidden">
                {blog.coverImage ? (
                  <img
                    src={blog.coverImage}
                    alt={blog.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/20">
                    <Newspaper size={35} />
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs text-[#D5A34A]">
                    {blog.category}
                  </span>
                  <span className="text-xs text-white/35">
                    {blog.readTime} min read
                  </span>
                </div>

                <h3 className="text-lg font-semibold mb-2">
                  {blog.title}
                </h3>

                <p className="text-sm text-white/40 leading-relaxed line-clamp-3">
                  {blog.excerpt}
                </p>

                <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/[0.07]">
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      blog.isPublished
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-yellow-500/10 text-yellow-400'
                    }`}
                  >
                    {blog.isPublished ? 'Published' : 'Draft'}
                  </span>

                  <span className="text-xs text-white/35">
                    By {blog.author}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => handleEditBlog(blog)}
                    disabled={saving || deletingId !== null}
                    className="flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-lg border border-[#C9943A]/25 bg-[#C9943A]/10 text-[#D5A34A] hover:bg-[#C9943A]/20 text-xs font-medium disabled:opacity-50"
                  >
                    <Pencil size={14} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTogglePublish(blog)}
                    disabled={saving || deletingId !== null}
                    className="flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-lg border border-white/10 text-white/65 hover:bg-white/[0.05] text-xs font-medium disabled:opacity-50"
                  >
                    {blog.isPublished ? (
                      <>
                        <EyeOff size={14} />
                        Unpublish
                      </>
                    ) : (
                      <>
                        <Eye size={14} />
                        Publish
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openDeleteModal(blog)}
                    disabled={deletingId !== null || saving}
                    className="flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-medium disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Custom Delete Modal */}
      {showDeleteModal && blogToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={closeDeleteModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-blog-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#10151F] p-7 shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-3 duration-300"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20">
              <AlertTriangle size={30} className="text-red-400" />
            </div>

            <h3
              id="delete-blog-title"
              className="text-xl font-semibold text-center text-white"
            >
              Delete Blog?
            </h3>

            <p className="text-sm text-white/45 text-center mt-3 leading-relaxed">
              Are you sure you want to delete this blog?
            </p>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#080B12] px-4 py-3 text-center">
              <p className="text-white font-semibold">
                {blogToDelete.title}
              </p>
              <p className="text-xs text-white/35 mt-1">
                This action cannot be undone.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-7">
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={closeDeleteModal}
                className="rounded-lg border border-white/10 px-4 py-3 text-sm text-white/70 hover:bg-white/[0.05] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deletingId !== null}
                onClick={handleDeleteBlog}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                {deletingId ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
