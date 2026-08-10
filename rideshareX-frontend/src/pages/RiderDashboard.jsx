import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Navigation, History, Ban, Star, Wallet, MapPin, Circle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { rideApi } from '../api/rideApi'
import { paymentApi } from '../api/paymentApi'
import LocationPicker from '../components/LocationPicker.jsx'
import RouteProgress from '../components/RouteProgress.jsx'
import RideCard from '../components/RideCard.jsx'
import RatingModal from '../components/RatingModal.jsx'
import PaymentModal from '../components/PaymentModal.jsx'
import Loader from '../components/Loader.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { formatCurrency } from '../utils/format'

const ACTIVE_STATUSES = ['REQUESTED', 'ACCEPTED', 'DRIVER_ARRIVED', 'STARTED']

const RATED_KEY = 'rsx_rated_rides'
const loadRatedIds = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(RATED_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

export default function RiderDashboard() {
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [pickup, setPickup] = useState(null)
  const [dropoff, setDropoff] = useState(null)
  const [booking, setBooking] = useState(false)
  const [payment, setPayment] = useState(null)
  const [ratingOpen, setRatingOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const [ratedIds, setRatedIds] = useState(loadRatedIds)

  const activeRide = history.find((r) => ACTIVE_STATUSES.includes(r.status))
  const lastCompleted = history.find((r) => r.status === 'COMPLETED')

  const loadHistory = useCallback(async () => {
    const res = await rideApi.getRiderHistory(user.userId)
    setHistory(res.data)
    return res.data
  }, [user.userId])

  useEffect(() => {
    loadHistory().finally(() => setLoading(false))
  }, [loadHistory])

  
  useEffect(() => {
    if (!activeRide) return
    const id = setInterval(() => {
      loadHistory()
    }, 5000)
    return () => clearInterval(id)
  }, [activeRide, loadHistory])

  useEffect(() => {
    if (!lastCompleted) {
      setPayment(null)
      return
    }
    paymentApi
      .getRidePayment(lastCompleted.id)
      .then((res) => setPayment(res.data))
      .catch(() => setPayment(null))
  }, [lastCompleted?.id]) 

  const handleBook = async (e) => {
    e.preventDefault()
    if (!pickup?.latitude || !dropoff?.latitude) {
      toast.error('Set both a pickup and drop-off point')
      return
    }
    setBooking(true)
    try {
      await rideApi.bookRide(user.userId, {
        pickupAddress: pickup.address,
        pickupLatitude: pickup.latitude,
        pickupLongitude: pickup.longitude,
        dropoffAddress: dropoff.address,
        dropoffLatitude: dropoff.latitude,
        dropoffLongitude: dropoff.longitude,
      })
      toast.success('Ride booked — finding your driver')
      setPickup(null)
      setDropoff(null)
      await loadHistory()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBooking(false)
    }
  }

  const handleCancel = async () => {
    if (!activeRide) return
    setActionLoading(true)
    try {
      await rideApi.cancelRide(activeRide.id, user.userId, 'Cancelled by rider')
      toast.success('Ride cancelled')
      await loadHistory()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handleRate = async ({ rating, review }) => {
    if (!lastCompleted) return
    setActionLoading(true)
    try {
      await rideApi.rateRide(lastCompleted.id, user.userId, { rating, review })
      const next = new Set(ratedIds).add(lastCompleted.id)
      setRatedIds(next)
      localStorage.setItem(RATED_KEY, JSON.stringify([...next]))
      toast.success('Thanks for the feedback!')
      setRatingOpen(false)
      await loadHistory()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  const handlePay = async (method) => {
    if (!lastCompleted) return
    setActionLoading(true)
    try {
      const res = await paymentApi.pay(user.userId, { rideId: lastCompleted.id, paymentMethod: method })
      setPayment(res.data)
      toast.success('Payment successful')
      setPaymentOpen(false)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <Loader full label="Loading your account" />

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <p className="eyebrow">Rider</p>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Where to, {user.name.split(' ')[0]}?</h1>
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {activeRide ? (
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <p className="eyebrow text-route-600">Active ride · #{activeRide.id}</p>
                {activeRide.status !== 'STARTED' && (
                  <button onClick={handleCancel} disabled={actionLoading} className="btn-ghost !px-3 !py-1.5 text-alert">
                    <Ban size={14} /> Cancel
                  </button>
                )}
              </div>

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

              {activeRide.driverName ? (
                <div className="mt-4 flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold">{activeRide.driverName}</p>
                    <p className="text-xs text-ink-400">
                      {activeRide.vehicleModel} · {activeRide.vehicleNumber}
                    </p>
                  </div>
                  <a href={`tel:${activeRide.driverPhone}`} className="btn-outline !px-3 !py-1.5 text-xs">
                    Call driver
                  </a>
                </div>
              ) : (
                <p className="mt-4 text-sm text-ink-400">Looking for a nearby driver…</p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-4 text-sm">
                <span className="text-ink-500">Estimated fare</span>
                <span className="font-display text-lg font-bold">{formatCurrency(activeRide.estimatedFare)}</span>
              </div>
            </div>
          ) : (
            <div className="card p-6">
              <p className="eyebrow">Book a ride</p>
              <h2 className="mt-1 font-display text-lg font-bold">Set your route</h2>
              <form onSubmit={handleBook} className="mt-5 space-y-5">
                <LocationPicker
                  pickup={pickup}
                  dropoff={dropoff}
                  onPickupChange={setPickup}
                  onDropoffChange={setDropoff}
                />
                <button type="submit" disabled={booking} className="btn-primary w-full">
                  <Navigation size={16} /> {booking ? 'Booking…' : 'Book this ride'}
                </button>
              </form>
            </div>
          )}

          {lastCompleted && !activeRide && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="card mt-6 p-6"
            >
              <p className="eyebrow">Last trip</p>
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{lastCompleted.dropoffAddress}</p>
                  <p className="text-xs text-ink-400">{formatCurrency(lastCompleted.actualFare)} · #{lastCompleted.id}</p>
                </div>
                <div className="flex gap-2">
                  {!ratedIds.has(lastCompleted.id) && (
                    <button onClick={() => setRatingOpen(true)} className="btn-outline !px-3 !py-2 text-xs">
                      <Star size={14} /> Rate
                    </button>
                  )}
                  {payment?.status !== 'COMPLETED' && (
                    <button onClick={() => setPaymentOpen(true)} className="btn-primary !px-3 !py-2 text-xs">
                      <Wallet size={14} /> Pay
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center gap-2 text-ink-500">
            <History size={16} />
            <p className="text-sm font-semibold uppercase tracking-wide">Ride history</p>
          </div>
          {history.length === 0 ? (
            <EmptyState
              icon={Navigation}
              title="No rides yet"
              description="Book your first ride and it'll show up here."
            />
          ) : (
            <div className="space-y-3">
              {history.map((ride) => (
                <RideCard key={ride.id} ride={ride} />
              ))}
            </div>
          )}
        </div>
      </div>

      <RatingModal open={ratingOpen} onClose={() => setRatingOpen(false)} onSubmit={handleRate} submitting={actionLoading} />
      <PaymentModal
        open={paymentOpen}
        amount={lastCompleted?.actualFare}
        onClose={() => setPaymentOpen(false)}
        onSubmit={handlePay}
        submitting={actionLoading}
      />
    </div>
  )
}
