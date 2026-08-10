import { useCallback, useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { ShieldCheck, Check, X, Star, Car, Users } from 'lucide-react'
import { adminApi } from '../api/adminApi'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import Loader from '../components/Loader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { VERIFICATION_META, DRIVER_STATUS_META } from '../utils/constants'
import { formatCurrency, initials } from '../utils/format'

const FILTERS = ['ALL', 'PENDING', 'VERIFIED', 'REJECTED']

export default function AdminDashboard() {
  const [drivers, setDrivers] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [busyId, setBusyId] = useState(null)

  const loadDrivers = useCallback(async () => {
    const res = await adminApi.getAllDrivers()
    setDrivers(res.data)
  }, [])

  useEffect(() => {
    loadDrivers().finally(() => setLoading(false))
  }, [loadDrivers])

  const filtered = useMemo(
    () => (filter === 'ALL' ? drivers : drivers.filter((d) => d.verificationStatus === filter)),
    [drivers, filter]
  )

  const counts = useMemo(
    () => ({
      total: drivers.length,
      pending: drivers.filter((d) => d.verificationStatus === 'PENDING').length,
      verified: drivers.filter((d) => d.verificationStatus === 'VERIFIED').length,
    }),
    [drivers]
  )

  const handleVerify = async (driverId, status) => {
    setBusyId(driverId)
    try {
      await adminApi.verifyDriver(driverId, status)
      toast.success(status === 'VERIFIED' ? 'Driver verified' : 'Driver rejected')
      await loadDrivers()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <Loader full label="Loading drivers" />

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <p className="eyebrow">Admin</p>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Driver verification</h1>
      </motion.div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Users} label="Total drivers" value={counts.total} />
        <StatCard icon={ShieldCheck} label="Pending review" value={counts.pending} accent="text-signal-600" />
        <StatCard icon={Check} label="Verified" value={counts.verified} accent="text-route-600" />
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors ${
              filter === f ? 'bg-ink-900 text-paper' : 'bg-white text-ink-500 hover:bg-ink-100'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <EmptyState icon={Car} title="No drivers here" description="Try a different filter." />
        ) : (
          filtered.map((driver) => (
            <div key={driver.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-route-500 text-xs font-bold text-white">
                  {initials(driver.name)}
                </div>
                <div>
                  <p className="text-sm font-semibold">{driver.name}</p>
                  <p className="text-xs text-ink-400">
                    {driver.vehicleModel} · {driver.vehicleColor} · {driver.vehicleNumber}
                  </p>
                  <p className="text-xs text-ink-400">License: {driver.licenseNumber}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-ink-500">
                <span className="flex items-center gap-1">
                  <Star size={12} className="fill-signal-500 text-signal-500" /> {driver.rating}
                </span>
                <span>·</span>
                <span>{driver.totalTrips} trips</span>
                <span>·</span>
                <span>{formatCurrency(driver.totalEarnings)}</span>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge meta={DRIVER_STATUS_META[driver.status]} fallback={driver.status} />
                <StatusBadge meta={VERIFICATION_META[driver.verificationStatus]} fallback={driver.verificationStatus} />
              </div>

              {driver.verificationStatus === 'PENDING' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleVerify(driver.id, 'VERIFIED')}
                    disabled={busyId === driver.id}
                    className="btn-primary !px-3 !py-2 text-xs"
                  >
                    <Check size={14} /> Verify
                  </button>
                  <button
                    onClick={() => handleVerify(driver.id, 'REJECTED')}
                    disabled={busyId === driver.id}
                    className="btn-danger !px-3 !py-2 text-xs"
                  >
                    <X size={14} /> Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
