import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UserPlus, Navigation, Car, User, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'

const DASHBOARD_PATH = { RIDER: '/rider', DRIVER: '/driver', ADMIN: '/admin' }

const ROLES = [
  { key: 'RIDER', label: 'Rider', icon: User, note: 'Book and track trips' },
  { key: 'DRIVER', label: 'Driver', icon: Car, note: 'Accept and drive trips' },
  { key: 'ADMIN', label: 'Admin', icon: ShieldCheck, note: 'Verify drivers' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'RIDER' })
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const sessionUser = await register(form)
      toast.success(`Account created — welcome, ${sessionUser.name.split(' ')[0]}`)
      navigate(DASHBOARD_PATH[sessionUser.role] || '/', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Could not create your account')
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
            <p className="eyebrow">Get started</p>
            <h1 className="font-display text-xl font-bold">Create your account</h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4 p-6">
          <div>
            <label className="label">I am a…</label>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map(({ key, label, icon: Icon }) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setForm((f) => ({ ...f, role: key }))}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 py-3 text-xs font-semibold transition-colors ${
                    form.role === key
                      ? 'border-signal-500 bg-signal-50 text-ink-900'
                      : 'border-ink-100 text-ink-500 hover:border-ink-200'
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Full name</label>
            <input required className="input" placeholder="Priya Sharma" value={form.name} onChange={update('name')} />
          </div>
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
            <label className="label">Phone (10-digit Indian number)</label>
            <input
              required
              pattern="[6-9]\d{9}"
              title="Enter a valid 10-digit Indian phone number"
              className="input"
              placeholder="98765 43210"
              value={form.phone}
              onChange={update('phone')}
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="input"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={update('password')}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <UserPlus size={16} /> {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-route-600 hover:underline">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
