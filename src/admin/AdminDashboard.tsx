
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Inbox,
  FolderKanban,
  Newspaper,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  ArrowUpRight,
  ArrowLeft,
  
  RefreshCw,
} from 'lucide-react'

import Enquiries from './Enquiries'
import Projects from './Projects'
import Blogs from './Blogs'
import Team from './Team'
import AdminSettings from './Settings'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:4000'

interface Enquiry {
  _id: string
  name: string
  email: string
  message: string
  status: 'new' | 'contacted' | 'completed'
  createdAt: string
}

interface DashboardStats {
  enquiries: number | null
  projects: number | null
  blogs: number | null
  team: number | null
}

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Enquiries', icon: Inbox },
  { name: 'Projects', icon: FolderKanban },
  { name: 'Blogs', icon: Newspaper },
  { name: 'Team', icon: Users },
  { name: 'Settings', icon: Settings },
]

const initialStats: DashboardStats = {
  enquiries: null,
  projects: null,
  blogs: null,
  team: null,
}

const getCount = (
  data: Record<string, unknown>,
  arrayKey: string,
): number | null => {
  const pagination = data.pagination as
    | { total?: number }
    | undefined

  if (typeof pagination?.total === 'number') {
    return pagination.total
  }

  if (typeof data.count === 'number') {
    return data.count
  }

  if (typeof data.total === 'number') {
    return data.total
  }

  if (Array.isArray(data[arrayKey])) {
    return (data[arrayKey] as unknown[]).length
  }

  return null
}

const formatDate = (date: string) => {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [activePage, setActivePage] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [error, setError] = useState('')

  const [stats, setStats] = useState<DashboardStats>(initialStats)
  const [recentEnquiries, setRecentEnquiries] = useState<Enquiry[]>([])
  const [statsLoading, setStatsLoading] = useState(true)
  const [statsError, setStatsError] = useState('')

  // Fetch dashboard statistics and recent enquiries
  const fetchDashboardData = async () => {
    setStatsLoading(true)
    setStatsError('')

    const fetchJSON = async (endpoint: string) => {
      const response = await fetch(`${API_URL}${endpoint}`, {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`)
      }

      return response.json()
    }

    const results = await Promise.allSettled([
      fetchJSON('/api/admin/enquiries?page=1&limit=5'),
      fetchJSON('/api/admin/projects?page=1&limit=1'),
      fetchJSON('/api/admin/blogs?page=1&limit=1'),
      fetchJSON('/api/team'),
    ])

    const [enquiriesResult, projectsResult, blogsResult, teamResult] =
      results

    if (enquiriesResult.status === 'fulfilled') {
      const data = enquiriesResult.value

      setStats((previous) => ({
        ...previous,
        enquiries: getCount(data, 'enquiries'),
      }))

      setRecentEnquiries(
        Array.isArray(data.enquiries) ? data.enquiries : [],
      )
    } else {
      setRecentEnquiries([])
      setStatsError('Unable to load enquiry information.')
    }

    if (projectsResult.status === 'fulfilled') {
      setStats((previous) => ({
        ...previous,
        projects: getCount(projectsResult.value, 'projects'),
      }))
    }

    if (blogsResult.status === 'fulfilled') {
      setStats((previous) => ({
        ...previous,
        blogs: getCount(blogsResult.value, 'blogs'),
      }))
    }

    if (teamResult.status === 'fulfilled') {
      setStats((previous) => ({
        ...previous,
        team: getCount(teamResult.value, 'members'),
      }))
    }

    setStatsLoading(false)
  }

  useEffect(() => {
    fetchDashboardData()
  }, [])

  // Logout admin
  const handleLogout = async () => {
    setLoggingOut(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Logout failed. Please try again.')
      }

      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to log out.',
      )
    } finally {
      setLoggingOut(false)
    }
  }

  const selectPage = (page: string) => {
    setActivePage(page)
    setSidebarOpen(false)
    setError('')
  }

  const goToWebsite = () => {
    navigate('/', { replace: true })
  }

  const statCards = [
    {
      title: 'Total Enquiries',
      value: stats.enquiries,
      detail: 'Website enquiries received',
      icon: Inbox,
      page: 'Enquiries',
    },
    {
      title: 'Total Projects',
      value: stats.projects,
      detail: 'Projects in your database',
      icon: FolderKanban,
      page: 'Projects',
    },
    {
      title: 'Total Blogs',
      value: stats.blogs,
      detail: 'Blog posts in your database',
      icon: Newspaper,
      page: 'Blogs',
    },
    {
      title: 'Team Members',
      value: stats.team,
      detail: 'Members in your team',
      icon: Users,
      page: 'Team',
    },
  ]

  const renderPage = () => {
    switch (activePage) {
      case 'Enquiries':
        return <Enquiries />

      case 'Projects':
        return <Projects />

      case 'Blogs':
        return <Blogs />

      case 'Team':
        return <Team />

      case 'Settings':
        return <AdminSettings />

      default:
        return (
          <>
            <div className="mb-9">
              <p className="text-[#C9943A] text-xs tracking-[0.25em] uppercase mb-3">
                Dashboard Overview
              </p>

              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                Welcome to your workspace.
              </h2>

              <p className="text-white/40 mt-3 text-sm">
                Manage your website content and activity from one place.
              </p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-9">
              {statCards.map((stat) => {
                const Icon = stat.icon

                return (
                  <button
                    key={stat.title}
                    type="button"
                    onClick={() => selectPage(stat.page)}
                    className="text-left bg-[#10151F] border border-white/[0.07] rounded-xl p-5 hover:border-[#C9943A]/40 transition-colors"
                  >
                    <div className="flex justify-between items-center mb-6">
                      <p className="text-sm text-white/50">
                        {stat.title}
                      </p>

                      <div className="w-9 h-9 rounded-lg bg-[#C9943A]/10 flex items-center justify-center text-[#C9943A]">
                        <Icon size={18} />
                      </div>
                    </div>

                    <h3 className="text-3xl font-semibold mb-2">
                      {statsLoading
                        ? '...'
                        : stat.value === null
                          ? '—'
                          : stat.value}
                    </h3>

                    <p className="text-xs text-white/30">
                      {stat.detail}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* Recent Enquiries and Quick Access */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

              <section className="xl:col-span-2 bg-[#10151F] border border-white/[0.07] rounded-xl p-6">
                <div className="flex items-center justify-between mb-7">
                  <div>
                    <h3 className="font-semibold text-lg">
                      Recent Enquiries
                    </h3>

                    <p className="text-xs text-white/35 mt-1">
                      Latest messages received from your website
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={fetchDashboardData}
                    disabled={statsLoading}
                    aria-label="Refresh dashboard"
                    className="text-white/40 hover:text-[#D5A34A] transition-colors disabled:opacity-40"
                  >
                    <RefreshCw
                      size={17}
                      className={statsLoading ? 'animate-spin' : ''}
                    />
                  </button>
                </div>

                {statsLoading && (
                  <div className="py-12 text-center text-sm text-white/40">
                    Loading dashboard information...
                  </div>
                )}

                {!statsLoading && statsError && (
                  <div className="py-10 text-center">
                    <p className="text-sm text-red-400">
                      {statsError}
                    </p>

                    <button
                      type="button"
                      onClick={fetchDashboardData}
                      className="mt-4 text-xs text-[#D5A34A] hover:underline"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!statsLoading &&
                  !statsError &&
                  recentEnquiries.length === 0 && (
                    <div className="py-12 text-center border border-dashed border-white/10 rounded-lg">
                      <Inbox
                        size={27}
                        className="mx-auto mb-3 text-white/25"
                      />

                      <p className="text-sm text-white/55">
                        No enquiries available yet.
                      </p>
                    </div>
                  )}

                {!statsLoading &&
                  !statsError &&
                  recentEnquiries.length > 0 && (
                    <div className="space-y-3">
                      {recentEnquiries.map((enquiry) => (
                        <div
                          key={enquiry._id}
                          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-lg bg-white/[0.03] border border-white/[0.05]"
                        >
                          <div className="min-w-0">
                            <h4 className="text-sm font-medium text-white">
                              {enquiry.name}
                            </h4>

                            <p className="text-xs text-white/40 mt-1 truncate">
                              {enquiry.email}
                            </p>

                            <p className="text-xs text-white/30 mt-2">
                              {formatDate(enquiry.createdAt)}
                            </p>
                          </div>

                          <span
                            className={`self-start sm:self-center text-[10px] uppercase tracking-wider px-3 py-1.5 rounded-full ${
                              enquiry.status === 'new'
                                ? 'bg-blue-500/10 text-blue-400'
                                : enquiry.status === 'contacted'
                                  ? 'bg-amber-500/10 text-amber-400'
                                  : 'bg-green-500/10 text-green-400'
                            }`}
                          >
                            {enquiry.status}
                          </span>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() => selectPage('Enquiries')}
                        className="w-full flex items-center justify-center gap-2 py-3 text-xs text-[#D5A34A] hover:bg-white/[0.03] rounded-lg transition-colors"
                      >
                        View all enquiries
                        <ArrowUpRight size={15} />
                      </button>
                    </div>
                  )}
              </section>

              <section className="bg-[#10151F] border border-white/[0.07] rounded-xl p-6">
                <h3 className="font-semibold text-lg mb-2">
                  Quick Access
                </h3>

                <p className="text-xs text-white/35 mb-6">
                  Manage your website sections.
                </p>

                <div className="space-y-2">
                  {navigation.slice(1).map((item) => {
                    const Icon = item.icon

                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => selectPage(item.name)}
                        className="w-full flex items-center justify-between p-3 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] transition-colors text-sm"
                      >
                        <span className="flex items-center gap-3 text-white/65">
                          <Icon size={17} />
                          {item.name}
                        </span>

                        <ArrowUpRight
                          size={16}
                          className="text-white/30"
                        />
                      </button>
                    )
                  })}
                </div>
              </section>
            </div>
          </>
        )
    }
  }

  return (
    <div className="min-h-screen bg-[#080B12] text-white flex">

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0D111B] border-r border-white/[0.07] flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-20 px-6 flex items-center border-b border-white/[0.07]">
          <div className="w-9 h-9 rounded-xl bg-[#C9943A]/15 border border-[#C9943A]/30 flex items-center justify-center text-[#C9943A] font-bold">
            AT
          </div>

          <div className="ml-3">
            <h2 className="font-semibold tracking-wide">
              Admin Studio
            </h2>

            <p className="text-[10px] tracking-[0.2em] text-white/35 uppercase">
              Management Portal
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden text-white/50"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-8">
          <p className="px-3 mb-4 text-[10px] uppercase tracking-[0.25em] text-white/30">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon
              const active = activePage === item.name

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => selectPage(item.name)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-colors ${
                    active
                      ? 'bg-[#C9943A]/10 text-[#D5A34A] border border-[#C9943A]/15'
                      : 'text-white/50 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="mt-auto p-4 border-t border-white/[0.07]">
          <div className="flex items-center gap-3 px-2 mb-5">
            <div className="w-9 h-9 rounded-full bg-[#C9943A]/15 flex items-center justify-center text-[#D5A34A] font-semibold">
              A
            </div>

            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                Administrator
              </p>

              <p className="text-xs text-white/35">
                Admin Account
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 lg:ml-64">

        {/* Header */}
        <header className="h-20 sticky top-0 z-30 bg-[#080B12]/90 backdrop-blur-xl border-b border-white/[0.07] px-5 sm:px-8 flex items-center justify-between">

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-white/60"
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-xs text-white/35 mb-1">
                Workspace / {activePage}
              </p>

              <h1 className="text-lg font-semibold">
                {activePage}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={goToWebsite}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#C9943A]/30 text-[#D5A34A] hover:bg-[#C9943A]/10 transition-colors text-xs sm:text-sm"
              title="Back to Website"
            >
              <ArrowLeft size={16} />

              <span className="hidden sm:inline">
                Back to Website
              </span>

              <span className="sm:hidden">
                Website
              </span>
            </button>

            <button
              type="button"
              aria-label="Search"
              className="text-white/40 hover:text-white transition-colors"
            >
              <Search size={19} />
            </button>

            <button
              type="button"
              aria-label="Notifications"
              className="relative text-white/40 hover:text-white transition-colors"
            >
              <Bell size={19} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#C9943A] rounded-full" />
            </button>

            <div className="w-9 h-9 rounded-full bg-[#C9943A]/15 border border-[#C9943A]/25 flex items-center justify-center text-[#D5A34A] font-semibold text-sm">
              A
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <div className="p-5 sm:p-8 max-w-[1500px] mx-auto">

          {error && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
            >
              {error}
            </div>
          )}

          {renderPage()}

        </div>
      </main>
    </div>
  )
}
