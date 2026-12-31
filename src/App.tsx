
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import RequireAdmin from './admin/RequireAdmin'
import AdminDashboard from './admin/AdminDashboard'

const Website = lazy(() => import('./Website'))
const AdminLogin = lazy(() => import('./admin/AdminLogin'))
const BlogDetail = lazy(() => import('./sections/BlogDetail'))

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080B12]" />
      }
    >
      <Routes>
        {/* Main Website */}
        <Route
          path="/"
          element={<Website />}
        />

        {/* Individual Blog Article */}
        <Route
          path="/blogs/:slug"
          element={<BlogDetail />}
        />

        {/* Admin Login */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* Protected Admin Dashboard */}
        <Route
          path="/admin"
          element={
            <RequireAdmin>
              <AdminDashboard />
            </RequireAdmin>
          }
        />

        {/* Unknown Routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </Suspense>
  )
}
