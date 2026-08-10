import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, ShieldCheck, Wallet, Gauge, Star, Circle, MapPin } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

const DASHBOARD_PATH = { RIDER: '/rider', DRIVER: '/driver', ADMIN: '/admin' }

const FEATURES = [
  {
    icon: Gauge,
    title: 'Matched in seconds',
    body: 'The nearest available, verified driver is assigned to your trip the moment you book — no waiting for offers.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified drivers only',
    body: 'Every driver on the road has been checked and approved by our admin team before their first trip.',
  },
  {
    icon: Wallet,
    title: 'Pay your way',
    body: 'Cash, card, UPI or wallet — settle up however suits you, right after the ride ends.',
  },
]

const STEPS = [
  { label: 'Requested', note: 'Set pickup & drop-off' },
  { label: 'Accepted', note: 'Nearest driver assigned' },
  { label: 'Started', note: 'Trip is underway' },
  { label: 'Completed', note: 'Rate & pay' },
]

export default function Landing() {
  const { user } = useAuth()

  return (
    <div className="overflow-hidden">
      {}
      <section className="relative bg-ink-900 text-paper">
        <div className="bg-grid-fade pointer-events-none absolute inset-0 [background-size:22px_22px]" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-2 md:items-center md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="eyebrow text-signal-400">Point A to point B</p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
              Your ride, drawn out on the line.
            </h1>
            <p className="mt-5 max-w-md text-ink-200">
              Book a trip, watch a real driver get matched to you, and follow the route as it
              happens — from request to drop-off, one honest line at a time.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={user ? DASHBOARD_PATH[user.role] : '/register'} className="btn-primary">
                {user ? 'Go to dashboard' : 'Book your first ride'} <ArrowRight size={16} />
              </Link>
              <Link to={user ? DASHBOARD_PATH[user.role] : '/login'} className="btn-outline !bg-transparent !text-paper !border-ink-600 hover:!border-signal-400">
                {user ? 'Continue' : 'I already have an account'}
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <div className="rounded-2xl border border-ink-700 bg-ink-800 p-6 shadow-2xl">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-ink-400">
                <span>Ride #4821</span>
                <span className="rounded-full bg-route-500/15 px-2 py-1 text-route-300">On the way</span>
              </div>

              <div className="relative mt-6 pl-4">
                <div className="absolute bottom-2 left-[7px] top-2 route-line route-line-animated w-px text-signal-400" />
                <div className="mb-8 flex items-start gap-3">
                  <Circle size={13} className="mt-0.5 shrink-0 fill-route-400 text-route-400" />
                  <div>
                    <p className="text-xs text-ink-400">Pickup</p>
                    <p className="text-sm font-semibold text-paper">Koregaon Park, Pune</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin size={15} className="mt-0.5 shrink-0 text-signal-400" />
                  <div>
                    <p className="text-xs text-ink-400">Drop-off</p>
                    <p className="text-sm font-semibold text-paper">Pune Airport (PNQ)</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl bg-ink-900 px-4 py-3">
                <div>
                  <p className="text-xs text-ink-400">Driver</p>
                  <p className="text-sm font-semibold text-paper">Rohan · Honda City · MH12 AB 4321</p>
                </div>
                <div className="flex items-center gap-1 text-signal-400">
                  <Star size={13} className="fill-signal-400" />
                  <span className="text-sm font-semibold">4.9</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Four stops, start to finish</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, idx) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="card p-5"
            >
              <span className="font-mono text-xs font-semibold text-ink-300">0{idx + 1}</span>
              <p className="mt-2 font-display text-lg font-bold">{step.label}</p>
              <p className="mt-1 text-sm text-ink-500">{step.note}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-5">
          <p className="eyebrow">Why RideShareX</p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Built for a trip you can trust</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="rounded-2xl border border-ink-100 p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-signal-50 text-signal-700">
                  <Icon size={20} />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-ink-500">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="rounded-3xl bg-ink-900 px-8 py-12 text-center text-paper sm:px-16">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Riding, driving, or both?</h2>
          <p className="mx-auto mt-3 max-w-md text-ink-300">
            One account, one role picked at sign-up — rider, driver, or admin. Switch on the fly is
            coming; for now, pick the seat you're in.
          </p>
          <Link to="/register" className="btn-primary mt-6 inline-flex">
            Create your account <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}
