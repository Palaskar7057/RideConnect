import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Navigation } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { initials } from '../utils/format'

const DASHBOARD_PATH = {
  RIDER: '/rider',
  DRIVER: '/driver',
  ADMIN: '/admin',
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link to={user ? DASHBOARD_PATH[user.role] : '/'} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-900 text-signal-500">
            <Navigation size={18} strokeWidth={2.5} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            RideShare<span className="text-signal-600">X</span>
          </span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-xs uppercase tracking-wide text-ink-400">{user.role}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-route-500 text-xs font-bold text-white">
              {initials(user.name)}
            </div>
            <button onClick={handleLogout} className="btn-ghost !px-3 !py-2" title="Log out">
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost">
              Log in
            </Link>
            <Link to="/register" className="btn-primary">
              Get started
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
