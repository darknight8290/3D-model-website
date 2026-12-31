
import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:4000'

interface RequireAdminProps {
  children: ReactNode
}

export default function RequireAdmin({
  children,
}: RequireAdminProps) {
  const [status, setStatus] = useState<
    'checking' | 'authenticated' | 'unauthenticated'
  >('checking')

  useEffect(() => {
    let active = true

    const checkSession = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/auth/session`,
          {
            method: 'GET',
            credentials: 'include',
          }
        )

        if (!active) return

        setStatus(
          response.ok ? 'authenticated' : 'unauthenticated'
        )
      } catch {
        if (active) {
          setStatus('unauthenticated')
        }
      }
    }

    checkSession()

    return () => {
      active = false
    }
  }, [])

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-[#080B12] text-white flex items-center justify-center">
        Checking admin session...
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace />
  }

  return <>{children}</>
}
