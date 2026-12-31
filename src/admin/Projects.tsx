
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  FolderKanban,
  RefreshCw,
  Plus,
  Save,
  Trash2,
  LoaderCircle,
  AlertTriangle,
  Pencil,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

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
  isPublished: boolean
}

interface ProjectForm {
  title: string
  slug: string
  tag: string
  year: string
  brief: string
  approach: string
  result: string
  imageUrl: string
  order: number | ''
  isFeatured: boolean
  isPublished: boolean
}

const emptyForm: ProjectForm = {
  title: '',
  slug: '',
  tag: '',
  year: new Date().getFullYear().toString(),
  brief: '',
  approach: '',
  result: '',
  imageUrl: '',
  order: 0,
  isFeatured: false,
  isPublished: false,
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<ProjectForm>(emptyForm)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null)

  const fetchProjects = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/admin/projects`, {
        method: 'GET',
        credentials: 'include',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to load projects.')
      }

      setProjects(data.projects || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const updateField = (
    field: keyof ProjectForm,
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

  // Open form for creating a new project
  const openCreateForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  // Open form with existing project details
  const handleEditProject = (project: Project) => {
    setEditingId(project._id)

    setForm({
      title: project.title || '',
      slug: project.slug || '',
      tag: project.tag || '',
      year: project.year || '',
      brief: project.brief || '',
      approach: project.approach || '',
      result: project.result || '',
      imageUrl: project.imageUrl || '',
      order: project.order ?? 0,
      isFeatured: project.isFeatured ?? false,
      isPublished: project.isPublished ?? false,
    })

    setShowForm(true)
    setError('')
    setSuccess('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Create or update project
  const handleSubmitProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const projectPayload = {
        ...form,
        order: form.order === '' ? 0 : form.order,
      }

      const isEditing = editingId !== null

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/admin/projects/${editingId}`
          : `${API_URL}/api/admin/projects`,
        {
          method: isEditing ? 'PATCH' : 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(projectPayload),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          (isEditing ? 'Unable to update project.' : 'Unable to create project.'),
        )
      }

      setSuccess(
        isEditing
          ? 'Project updated successfully.'
          : 'Project created successfully.',
      )

      setForm(emptyForm)
      setEditingId(null)
      setShowForm(false)

      await fetchProjects()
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

  // Delete modal
  const openDeleteModal = (project: Project) => {
    setProjectToDelete(project)
    setShowDeleteModal(true)
    setError('')
    setSuccess('')
  }

  const closeDeleteModal = () => {
    if (deletingId) return

    setShowDeleteModal(false)
    setProjectToDelete(null)
  }

  // Delete project after confirmation
  const handleDeleteProject = async () => {
    if (!projectToDelete) return

    const project = projectToDelete

    setDeletingId(project._id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}/api/admin/projects/${project._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to delete project.')
      }

      setProjects((previous) =>
        previous.filter((item) => item._id !== project._id),
      )

      setSuccess(`"${project.title}" deleted successfully.`)
      setShowDeleteModal(false)
      setProjectToDelete(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete project.')
    } finally {
      setDeletingId(null)
    }
  }

  // Close delete modal with Escape key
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
            Portfolio Management
          </p>

          <h2 className="text-2xl sm:text-3xl font-semibold">Projects</h2>

          <p className="text-sm text-white/40 mt-2">
            Manage the projects displayed on your website.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchProjects}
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
            Add Project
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

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitProject}
          className="bg-[#10151F] border border-white/[0.08] rounded-xl p-5 sm:p-7 mb-7"
        >
          <div className="mb-7">
            <p className="text-[#C9943A] text-xs tracking-[0.2em] uppercase mb-2">
              Portfolio Management
            </p>

            <h3 className="text-xl font-semibold">
              {editingId ? 'Edit Project' : 'Create Project'}
            </h3>

            <p className="text-sm text-white/40 mt-1">
              {editingId
                ? 'Update the project details below.'
                : 'Enter the new project details below.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm text-white/65 mb-2">
                Project Title *
              </label>
              <input
                required
                maxLength={150}
                value={form.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                placeholder="Enter project title"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Project Slug *
              </label>
              <input
                required
                value={form.slug}
                onChange={(event) => updateField('slug', event.target.value)}
                placeholder="project-name"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Category / Tag *
              </label>
              <input
                required
                value={form.tag}
                onChange={(event) => updateField('tag', event.target.value)}
                placeholder="Brand · Web Design"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Project Year *
              </label>
              <input
                required
                value={form.year}
                onChange={(event) => updateField('year', event.target.value)}
                placeholder="2026"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Project Image URL *
              </label>
              <input
                required
                type="url"
                value={form.imageUrl}
                onChange={(event) => updateField('imageUrl', event.target.value)}
                placeholder="https://example.com/project-image.jpg"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Project Brief *
              </label>
              <textarea
                required
                rows={3}
                value={form.brief}
                onChange={(event) => updateField('brief', event.target.value)}
                placeholder="What was the client's requirement?"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A] resize-y"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Our Approach *
              </label>
              <textarea
                required
                rows={3}
                value={form.approach}
                onChange={(event) => updateField('approach', event.target.value)}
                placeholder="How did we approach this project?"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A] resize-y"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Project Result *
              </label>
              <textarea
                required
                rows={3}
                value={form.result}
                onChange={(event) => updateField('result', event.target.value)}
                placeholder="What was the final outcome?"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A] resize-y"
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

            <div className="flex flex-col justify-center gap-4">
              <label className="flex items-center gap-3 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(event) => updateField('isFeatured', event.target.checked)}
                  className="accent-[#C9943A] w-4 h-4"
                />
                Featured Project
              </label>

              <label className="flex items-center gap-3 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(event) => updateField('isPublished', event.target.checked)}
                  className="accent-[#C9943A] w-4 h-4"
                />
                Publish Project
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
                  ? 'Update Project'
                  : 'Save Project'}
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

      {/* Project Count */}
      <div className="bg-[#10151F] border border-white/[0.07] rounded-xl p-5 mb-6">
        <p className="text-sm text-white/45 mb-2">Total Projects</p>
        <h3 className="text-3xl font-semibold">{projects.length}</h3>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center text-white/45">
          Loading projects...
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && projects.length === 0 && (
        <div className="bg-[#10151F] border border-dashed border-white/10 rounded-xl py-16 px-5 text-center">
          <FolderKanban size={32} className="mx-auto mb-4 text-[#C9943A]" />
          <h3 className="text-lg font-semibold mb-2">No projects found</h3>
          <p className="text-sm text-white/40">
            Your project collection is currently empty.
          </p>
        </div>
      )}

      {/* Projects List */}
      {!loading && !error && projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => (
            <article
              key={project._id}
              className="overflow-hidden rounded-xl bg-[#10151F] border border-white/[0.07]"
            >
              <div className="h-48 bg-[#080B12] overflow-hidden">
                {project.imageUrl ? (
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/20">
                    <FolderKanban size={35} />
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs text-[#D5A34A]">
                    {project.tag}
                  </span>
                  <span className="text-xs text-white/35">
                    {project.year}
                  </span>
                </div>

                <h3 className="text-lg font-semibold mb-2">
                  {project.title}
                </h3>

                <p className="text-sm text-white/40 leading-relaxed line-clamp-3">
                  {project.brief}
                </p>

                <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/[0.07]">
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      project.isPublished
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-yellow-500/10 text-yellow-400'
                    }`}
                  >
                    {project.isPublished ? 'Published' : 'Draft'}
                  </span>

                  {project.isFeatured && (
                    <span className="text-xs text-[#D5A34A]">
                      Featured
                    </span>
                  )}
                </div>

                {/* Edit and Delete Buttons */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => handleEditProject(project)}
                    disabled={saving || deletingId !== null}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#C9943A]/25 bg-[#C9943A]/10 text-[#D5A34A] hover:bg-[#C9943A]/20 text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => openDeleteModal(project)}
                    disabled={deletingId !== null || saving}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Custom Delete Modal */}
      {showDeleteModal && projectToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={closeDeleteModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#10151F] p-7 shadow-2xl animate-in zoom-in-95 slide-in-from-bottom-3 duration-300"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20">
              <AlertTriangle size={30} className="text-red-400" />
            </div>

            <h3
              id="delete-project-title"
              className="text-xl font-semibold text-center text-white"
            >
              Delete Project?
            </h3>

            <p className="text-sm text-white/45 text-center mt-3 leading-relaxed">
              Are you sure you want to delete this project?
            </p>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#080B12] px-4 py-3 text-center">
              <p className="text-white font-semibold">
                {projectToDelete.title}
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
                onClick={handleDeleteProject}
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
