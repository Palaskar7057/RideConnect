import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  Car,
  Power,
  Star,
  Wallet,
  Route as RouteIcon,
  Crosshair,
  History,
  MapPin,
  Circle,
  PlayCircle,
  CheckCircle2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { driverApi } from '../api/driverApi'
import { rideApi } from '../api/rideApi'
import StatCard from '../components/StatCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import RouteProgress from '../components/RouteProgress.jsx'
import RideCard from '../components/RideCard.jsx'
import Loader from '../components/Loader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { DRIVER_STATUS_META, VERIFICATION_META } from '../utils/constants'
import { formatCurrency } from '../utils/format'

const ACTIVE_STATUSES = ['ACCEPTED', 'DRIVER_ARRIVED', 'STARTED']

function DriverOnboarding({ userId, onRegistered }) {
  const [form, setForm] = useState({
    licenseNumber: '',
    vehicleNumber: '',
    vehicleModel: '',
    vehicleColor: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await driverApi.registerDriver(userId, form)
      toast.success('Driver profile created — awaiting verification')
      onRegistered(res.data)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-16">
      <p className="eyebrow">One more step</p>
      <h1 className="mt-1 font-display text-2xl font-bold">Register your vehicle</h1>
      <p className="mt-2 text-sm text-ink-500">
        Add your license and vehicle details. An admin will verify your profile before you can go
        online.
      </p>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label">License number</label>
          <input required className="input" value={form.licenseNumber} onChange={update('licenseNumber')} />
        </div>
        <div>
          <label className="label">Vehicle number</label>
          <input required className="input" placeholder="MH12 AB 1234" value={form.vehicleNumber} onChange={update('vehicleNumber')} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Vehicle model</label>
            <input required className="input" placeholder="Honda City" value={form.vehicleModel} onChange={update('vehicleModel')} />
          </div>
          <div>
            <label className="label">Vehicle color</label>
            <input required className="input" placeholder="White" value={form.vehicleColor} onChange={update('vehicleColor')} />
          </div>
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          <Car size={16} /> {submitting ? 'Saving…' : 'Register vehicle'}
        </button>
      </form>
    </div>
  )
}

export default function DriverDashboard() {
  const { user } = useAuth()
  const [driver, setDriver] = useState(undefined) 
  const [history, setHistory] = useState([])
  const [statusLoading, setStatusLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const loadDriver = useCallback(async () => {
    try {
      const res = await driverApi.getDriverByUser(user.userId)
      setDriver(res.data)
      return res.data
    } catch {
      setDriver(null)
      return null
    }
  }, [user.userId])

  const loadHistory = useCallback(async (driverId) => {
    if (!driverId) return
    const res = await rideApi.getDriverHistory(driverId)
    setHistory(res.data)
  }, [])

  useEffect(() => {
    loadDriver()
  }, [loadDriver])

  useEffect(() => {
    if (driver?.id) loadHistory(driver.id)
  }, [driver?.id, loadHistory])

  const activeRide = history.find((r) => ACTIVE_STATUSES.includes(r.status))

  useEffect(() => {
    if (!driver?.id) return
    const id = setInterval(() => loadHistory(driver.id), 5000)
    return () => clearInterval(id)
  }, [driver?.id, loadHistory])

  const updateLocation = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Location services are unavailable'))
        return
      }
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await driverApi.updateLocation(driver.id, {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            })
            setDriver(res.data)
            resolve(res.data)
          } catch (err) {
            reject(err)
          }
        },
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 8000 }
      )
    })

  const handleLocate = async () => {
    setLocating(true)
    try {
      await updateLocation()
      toast.success('Location updated')
    } catch (err) {
      toast.error(err.message || 'Could not fetch your location')
    } finally {
      setLocating(false)
    }
  }

  const toggleStatus = async () => {
    if (driver.verificationStatus !== 'VERIFIED') {
      toast.error('Your profile is still awaiting verification')
      return
    }
    setStatusLoading(true)
    try {
      if (driver.status === 'OFFLINE') {
        
        try {
          await updateLocation()
        } catch {
          
        }
      }
      const nextStatus = driver.status === 'OFFLINE' ? 'ONLINE' : 'OFFLINE'
      const res = await driverApi.updateStatus(driver.id, { status: nextStatus })
      setDriver(res.data)
      toast.success(nextStatus === 'ONLINE' ? "You're online" : "You're offline")
    } catch (err) {
      toast.error(err.message)
    } finally {
      setStatusLoading(false)
    }
  }

  const handleStart = async () => {
    setActionLoading(true)
    try {
      await rideApi.startRide(activeRide.id, driver.id)
      toast.success('Ride started')
      await loadHistory(driver.id)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleComplete = async () => {
    setActionLoading(true)
    try {
      await rideApi.completeRide(activeRide.id, driver.id)
      toast.success('Ride completed')
      const updated = await driverApi.getDriver(driver.id)
      setDriver(updated.data)
      await loadHistory(driver.id)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  if (driver === undefined) return <Loader full label="Loading your account" />
  if (driver === null) return <DriverOnboarding userId={user.userId} onRegistered={setDriver} />

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="eyebrow">Driver</p>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Hey, {user.name.split(' ')[0]}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge meta={VERIFICATION_META[driver.verificationStatus]} fallback={driver.verificationStatus} />
            <StatusBadge meta={DRIVER_STATUS_META[driver.status]} fallback={driver.status} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleLocate} disabled={locating} className="btn-outline">
            <Crosshair size={16} /> {locating ? 'Locating…' : 'Update location'}
          </button>
          <button
            onClick={toggleStatus}
            disabled={statusLoading || driver.status === 'ON_TRIP'}
            className={driver.status === 'ONLINE' ? 'btn-dark' : 'btn-primary'}
          >
            <Power size={16} /> {driver.status === 'ONLINE' ? 'Go offline' : 'Go online'}
          </button>
        </div>
      </motion.div>

      {driver.verificationStatus === 'PENDING' && (
        <div className="mt-6 rounded-xl border border-signal-200 bg-signal-50 px-4 py-3 text-sm text-signal-800">
          Your vehicle details are being reviewed by an admin. You'll be able to go online once
          you're verified.
        </div>
      )}
      {driver.verificationStatus === 'REJECTED' && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-alert">
          Your driver profile was rejected. Please contact support.
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} label="Total earnings" value={formatCurrency(driver.totalEarnings)} />
        <StatCard icon={RouteIcon} label="Total trips" value={driver.totalTrips ?? 0} />
        <StatCard icon={Star} label="Rating" value={driver.rating ?? '—'} accent="text-signal-600" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {activeRide ? (
            <div className="card p-6">
              <p className="eyebrow text-route-600">Active ride · #{activeRide.id}</p>
              <div className="mt-6">
                <RouteProgress status={activeRide.status} />
              </div>

              <div className="mt-6 space-y-2 rounded-xl bg-ink-50 p-4">
                <div className="flex items-start gap-2 text-sm">
                  <Circle size={10} className="mt-1 shrink-0 fill-route-500 text-route-500" />
                  <span>{activeRide.pickupAddress}</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <MapPin size={12} className="mt-0.5 shrink-0 text-signal-600" />
                  <span>{activeRide.dropoffAddress}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">{activeRide.riderName}</p>
                  <p className="text-xs text-ink-400">{activeRide.distanceKm} km trip</p>
                </div>
                <span className="font-display font-bold">{formatCurrency(activeRide.estimatedFare)}</span>
              </div>

              <div className="mt-5 flex gap-3">
                {activeRide.status === 'ACCEPTED' || activeRide.status === 'DRIVER_ARRIVED' ? (
                  <button onClick={handleStart} disabled={actionLoading} className="btn-primary w-full">
                    <PlayCircle size={16} /> Start ride
                  </button>
                ) : activeRide.status === 'STARTED' ? (
                  <button onClick={handleComplete} disabled={actionLoading} className="btn-primary w-full">
                    <CheckCircle2 size={16} /> Complete ride
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={Car}
              title={driver.status === 'ONLINE' ? 'Waiting for a ride request' : "You're offline"}
              description={
                driver.status === 'ONLINE'
                  ? "You'll be matched automatically when a nearby rider books."
                  : 'Go online to start receiving ride requests.'
              }
            />
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center gap-2 text-ink-500">
            <History size={16} />
            <p className="text-sm font-semibold uppercase tracking-wide">Trip history</p>
          </div>
          {history.length === 0 ? (
            <EmptyState icon={History} title="No trips yet" description="Completed trips will show up here." />
          ) : (
            <div className="space-y-3">
              {history.map((ride) => (
                <RideCard key={ride.id} ride={ride} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
