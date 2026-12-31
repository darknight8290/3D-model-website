
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  Users,
  RefreshCw,
  Plus,
  Save,
  Trash2,
  LoaderCircle,
  AlertTriangle,
  Pencil,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

interface TeamMember {
  _id: string
  name: string
  role: string
  image: string
  bio: string
  order: number
  isActive: boolean
}

interface TeamForm {
  name: string
  role: string
  image: string
  bio: string
  order: number | ''
  isActive: boolean
}

const emptyForm: TeamForm = {
  name: '',
  role: '',
  image: '',
  bio: '',
  order: 0,
  isActive: true,
}

export default function Team() {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<TeamForm>(emptyForm)

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null)

  // Fetch team members
  const fetchMembers = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/team`, {
        method: 'GET',
        credentials: 'include',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to load team members.')
      }

      setMembers(data.members || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  // Update form fields
  const updateField = (
    field: keyof TeamForm,
    value: string | number | boolean,
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  // Open create form
  const openCreateForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  // Open edit form
  const handleEditMember = (member: TeamMember) => {
    setEditingId(member._id)

    setForm({
      name: member.name || '',
      role: member.role || '',
      image: member.image || '',
      bio: member.bio || '',
      order: member.order ?? 0,
      isActive: member.isActive ?? true,
    })

    setShowForm(true)
    setError('')
    setSuccess('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Create or update team member
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const isEditing = editingId !== null

      const payload = {
        ...form,
        order: form.order === '' ? 0 : form.order,
      }

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/team/${editingId}`
          : `${API_URL}/api/team`,
        {
          method: isEditing ? 'PUT' : 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
          data.error ||
          (isEditing
            ? 'Unable to update team member.'
            : 'Unable to create team member.'),
        )
      }

      setSuccess(
        isEditing
          ? 'Team member updated successfully.'
          : 'Team member created successfully.',
      )

      setShowForm(false)
      setEditingId(null)
      setForm(emptyForm)

      await fetchMembers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  // Close form
  const closeForm = () => {
    setShowForm(false)
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  // Open delete confirmation
  const openDeleteModal = (member: TeamMember) => {
    setMemberToDelete(member)
    setShowDeleteModal(true)
    setError('')
    setSuccess('')
  }

  const closeDeleteModal = () => {
    if (deletingId) return

    setShowDeleteModal(false)
    setMemberToDelete(null)
  }

  // Delete team member
  const handleDeleteMember = async () => {
    if (!memberToDelete) return

    const member = memberToDelete

    setDeletingId(member._id)
    setError('')
    setSuccess('')

    try {
      const response = await fetch(
        `${API_URL}/api/team/${member._id}`,
        {
          method: 'DELETE',
          credentials: 'include',
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Unable to delete team member.')
      }

      setMembers((previous) =>
        previous.filter((item) => item._id !== member._id),
      )

      setSuccess(`${member.name} deleted successfully.`)
      setShowDeleteModal(false)
      setMemberToDelete(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete team member.')
    } finally {
      setDeletingId(null)
    }
  }

  // Close modal with Escape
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
            Website Management
          </p>

          <h2 className="text-2xl sm:text-3xl font-semibold">
            Team Members
          </h2>

          <p className="text-sm text-white/40 mt-2">
            Manage the people displayed on your website.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchMembers}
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
            Add Member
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
          onSubmit={handleSubmit}
          className="bg-[#10151F] border border-white/[0.08] rounded-xl p-5 sm:p-7 mb-7"
        >
          <div className="mb-7">
            <p className="text-[#C9943A] text-xs tracking-[0.2em] uppercase mb-2">
              Team Management
            </p>

            <h3 className="text-xl font-semibold">
              {editingId ? 'Edit Team Member' : 'Add Team Member'}
            </h3>

            <p className="text-sm text-white/40 mt-1">
              Enter the team member details below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm text-white/65 mb-2">
                Full Name *
              </label>

              <input
                required
                maxLength={100}
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="Enter full name"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div>
              <label className="block text-sm text-white/65 mb-2">
                Designation / Role *
              </label>

              <input
                required
                maxLength={100}
                value={form.role}
                onChange={(event) => updateField('role', event.target.value)}
                placeholder="Creative Director"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Profile Image URL *
              </label>

              <input
                required
                type="url"
                value={form.image}
                onChange={(event) => updateField('image', event.target.value)}
                placeholder="https://example.com/team-member.jpg"
                className="w-full bg-[#080B12] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-[#C9943A]"
              />

              {form.image && (
                <div className="mt-4">
                  <p className="text-xs text-white/40 mb-2">Image Preview</p>
                  <img
                    src={form.image}
                    alt="Team member preview"
                    className="w-28 h-28 object-cover rounded-lg border border-white/10"
                  />
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-white/65 mb-2">
                Biography
              </label>

              <textarea
                rows={4}
                maxLength={1000}
                value={form.bio}
                onChange={(event) => updateField('bio', event.target.value)}
                placeholder="Write a short introduction about this team member..."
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

            <div className="flex items-center">
              <label className="flex items-center gap-3 text-sm text-white/70">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    updateField('isActive', event.target.checked)
                  }
                  className="accent-[#C9943A] w-4 h-4"
                />
                Active Member (visible on website)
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
                  ? 'Update Member'
                  : 'Save Member'}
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

      {/* Member Count */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-[#10151F] border border-white/[0.07] rounded-xl p-5">
          <p className="text-sm text-white/45 mb-2">Total Members</p>
          <h3 className="text-3xl font-semibold">{members.length}</h3>
        </div>

        <div className="bg-[#10151F] border border-white/[0.07] rounded-xl p-5">
          <p className="text-sm text-white/45 mb-2">Active Members</p>
          <h3 className="text-3xl font-semibold">
            {members.filter((member) => member.isActive).length}
          </h3>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center text-white/45">
          Loading team members...
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && members.length === 0 && (
        <div className="bg-[#10151F] border border-dashed border-white/10 rounded-xl py-16 px-5 text-center">
          <Users size={32} className="mx-auto mb-4 text-[#C9943A]" />

          <h3 className="text-lg font-semibold mb-2">
            No team members found
          </h3>

          <p className="text-sm text-white/40">
            Your team collection is currently empty. Add your first member.
          </p>
        </div>
      )}

      {/* Team Members List */}
      {!loading && !error && members.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {members.map((member) => (
            <article
              key={member._id}
              className="overflow-hidden rounded-xl bg-[#10151F] border border-white/[0.07]"
            >
              <div className="h-56 bg-[#080B12] overflow-hidden">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover object-top"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/20">
                    <Users size={35} />
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs text-[#D5A34A]">
                    {member.role}
                  </span>

                  <span className="text-xs text-white/35">
                    Order: {member.order}
                  </span>
                </div>

                <h3 className="text-lg font-semibold mb-2">
                  {member.name}
                </h3>

                <p className="text-sm text-white/40 leading-relaxed line-clamp-3">
                  {member.bio || 'No biography added.'}
                </p>

                <div className="mt-5 pt-4 border-t border-white/[0.07]">
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      member.isActive
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-yellow-500/10 text-yellow-400'
                    }`}
                  >
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => handleEditMember(member)}
                    disabled={saving || deletingId !== null}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-[#C9943A]/25 bg-[#C9943A]/10 text-[#D5A34A] hover:bg-[#C9943A]/20 text-sm font-medium disabled:opacity-50"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => openDeleteModal(member)}
                    disabled={deletingId !== null || saving}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 text-sm font-medium disabled:opacity-50"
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && memberToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={closeDeleteModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-member-title"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#10151F] p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20">
              <AlertTriangle size={30} className="text-red-400" />
            </div>

            <h3
              id="delete-member-title"
              className="text-xl font-semibold text-center text-white"
            >
              Delete Team Member?
            </h3>

            <p className="text-sm text-white/45 text-center mt-3">
              Are you sure you want to delete this team member?
            </p>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#080B12] px-4 py-3 text-center">
              <p className="text-white font-semibold">
                {memberToDelete.name}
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
                className="rounded-lg border border-white/10 px-4 py-3 text-sm text-white/70 hover:bg-white/[0.05] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deletingId !== null}
                onClick={handleDeleteMember}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50"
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
