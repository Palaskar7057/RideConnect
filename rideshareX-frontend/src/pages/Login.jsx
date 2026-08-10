import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, Navigation } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'

const DASHBOARD_PATH = { RIDER: '/rider', DRIVER: '/driver', ADMIN: '/admin' }

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const sessionUser = await login(form)
      toast.success(`Welcome back, ${sessionUser.name.split(' ')[0]}`)
      const redirectTo = location.state?.from || DASHBOARD_PATH[sessionUser.role] || '/'
      navigate(redirectTo, { replace: true })
    } catch (err) {
      toast.error(err.message || 'Could not log in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-5 py-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-8 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-900 text-signal-500">
            <Navigation size={18} strokeWidth={2.5} />
          </span>
          <div>
            <p className="eyebrow">Welcome back</p>
            <h1 className="font-display text-xl font-bold">Log in to RideShareX</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4 p-6">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              placeholder="you@example.com"
              value={form.email}
              onChange={update('email')}
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              className="input"
              placeholder="••••••••"
              value={form.password}
              onChange={update('password')}
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <LogIn size={16} /> {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          New to RideShareX?{' '}
          <Link to="/register" className="font-semibold text-route-600 hover:underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
