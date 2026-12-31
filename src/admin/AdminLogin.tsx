
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LockKeyhole, Mail, ArrowRight } from 'lucide-react'

export default function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:4000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({ email, password }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Login failed. Please try again.')
      }

      navigate('/admin', { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to the server.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#080B12] text-white flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">

        <div className="text-center mb-10">
          <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#C9943A]/15 border border-[#C9943A]/30 flex items-center justify-center">
            <LockKeyhole size={25} className="text-[#C9943A]" />
          </div>

          <p className="text-[#C9943A] text-xs tracking-[0.35em] uppercase mb-3">
            Private Access
          </p>

          <h1 className="text-4xl font-semibold tracking-tight">
            Admin Portal
          </h1>

          <p className="text-white/45 text-sm mt-3">
            Sign in to manage your website.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-white/[0.04] border border-white/10 rounded-2xl p-7 sm:p-9 space-y-6"
        >
          <div>
            <label className="block text-sm text-white/65 mb-2">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
              />

              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                className="w-full h-13 bg-black/30 border border-white/10 rounded-xl pl-12 pr-4 text-white outline-none focus:border-[#C9943A] transition-colors placeholder:text-white/25"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/65 mb-2">
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
              />

              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full h-13 bg-black/30 border border-white/10 rounded-xl pl-12 pr-12 text-white outline-none focus:border-[#C9943A] transition-colors placeholder:text-white/25"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-13 rounded-xl bg-[#C9943A] text-[#080B12] font-semibold flex items-center justify-center gap-3 hover:bg-[#D9A84E] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}

            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="text-center text-xs text-white/30">
            Authorized administrators only.
          </p>
        </form>

        <p className="text-center text-xs text-white/30 mt-8">
          © {new Date().getFullYear()} Active Theory. Admin Access.
        </p>

      </div>
    </div>
  )
}
