
import { useCallback, useEffect, useState } from 'react'
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  CalendarDays,
  MessageSquare,
} from 'lucide-react'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:4000'

type Enquiry = {
  _id: string
  name: string
  email: string
  budget?: string
  message: string
  status: 'new' | 'contacted' | 'completed'
  createdAt: string
}

type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

const statusStyles = {
  new: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  contacted: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
}

export default function Enquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const fetchEnquiries = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
      })

      if (search.trim()) {
        params.set('search', search.trim())
      }

      if (status !== 'all') {
        params.set('status', status)
      }

      const response = await fetch(
        `${API_URL}/api/admin/enquiries?${params.toString()}`,
        {
          method: 'GET',
          credentials: 'include',
        },
      )

      const data = await response.json()

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Unable to load enquiries.')
      }

      setEnquiries(data.enquiries || [])
      setPagination(data.pagination)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong.',
      )
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => {
    fetchEnquiries()
  }, [fetchEnquiries])

  const updateStatus = async (
    id: string,
    newStatus: Enquiry['status'],
  ) => {
    try {
      setUpdatingId(id)
      setError('')

      const response = await fetch(
        `${API_URL}/api/admin/enquiries/${id}/status`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: newStatus }),
        },
      )

      const data = await response.json()

      if (!response.ok || !data.ok) {
        throw new Error(data.error || 'Unable to update status.')
      }

      await fetchEnquiries()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Status update failed.',
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#C9A96E]">
            Manage Website Enquiries
          </p>

          <h2 className="mt-2 text-2xl font-semibold text-white">
            Enquiries
          </h2>

          <p className="mt-1 text-sm text-white/40">
            View and manage messages submitted through your website.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchEnquiries}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-white/70 transition hover:border-[#C9A96E]/50 hover:text-[#C9A96E] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </div>

      {/* Total enquiries */}
      <div className="rounded-xl border border-white/10 bg-[#10151F] p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-[#C9A96E]/10 p-3 text-[#C9A96E]">
            <Mail size={20} />
          </div>

          <div>
            <p className="text-sm text-white/40">
              Total Enquiries
            </p>
            <p className="mt-1 text-2xl font-semibold text-white">
              {pagination.total}
            </p>
          </div>
        </div>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-white/10 bg-[#10151F] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#C9A96E]/50"
          />
        </div>

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value)
            setPage(1)
          }}
          className="rounded-lg border border-white/10 bg-[#10151F] px-4 py-3 text-sm text-white outline-none focus:border-[#C9A96E]/50"
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Enquiries list */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#10151F]">
        <div className="border-b border-white/10 px-5 py-4">
          <h3 className="font-medium text-white">
            All Enquiries
          </h3>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-white/40">
            Loading enquiries...
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare
              size={30}
              className="mx-auto text-white/20"
            />
            <p className="mt-3 text-sm text-white/50">
              No enquiries found.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {enquiries.map((enquiry) => (
              <div
                key={enquiry._id}
                className="p-5 transition hover:bg-white/[0.02]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h4 className="font-medium text-white">
                        {enquiry.name}
                      </h4>

                      <span
                        className={`rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider ${
                          statusStyles[enquiry.status]
                        }`}
                      >
                        {enquiry.status}
                      </span>
                    </div>

                    <a
                      href={`mailto:${enquiry.email}`}
                      className="mt-2 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-[#C9A96E]"
                    >
                      <Mail size={14} />
                      {enquiry.email}
                    </a>

                    {enquiry.budget && (
                      <p className="mt-2 text-xs text-white/40">
                        Budget: {enquiry.budget}
                      </p>
                    )}

                    <div className="mt-4 rounded-lg bg-white/[0.03] p-4">
                      <p className="whitespace-pre-wrap text-sm leading-6 text-white/65">
                        {enquiry.message}
                      </p>
                    </div>

                    <p className="mt-3 flex items-center gap-2 text-xs text-white/30">
                      <CalendarDays size={13} />
                      {formatDate(enquiry.createdAt)}
                    </p>
                  </div>

                  <div className="w-full lg:w-40">
                    <label className="mb-2 block text-xs text-white/40">
                      Update Status
                    </label>

                    <select
                      value={enquiry.status}
                      disabled={updatingId === enquiry._id}
                      onChange={(event) =>
                        updateStatus(
                          enquiry._id,
                          event.target.value as Enquiry['status'],
                        )
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#080B12] px-3 py-2.5 text-sm text-white outline-none focus:border-[#C9A96E]/50 disabled:opacity-50"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="completed">Completed</option>
                    </select>

                    {updatingId === enquiry._id && (
                      <p className="mt-2 text-xs text-[#C9A96E]">
                        Updating...
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && enquiries.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/40">
              Page {pagination.page} of {pagination.totalPages}
              {' · '}
              {pagination.total} enquiries
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-white/10 p-2 text-white/60 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
