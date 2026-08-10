import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet'
import L from 'leaflet'
import { ArrowLeft, Circle, MapPin, Star, Gauge, Clock } from 'lucide-react'
import { rideApi } from '../api/rideApi'
import { paymentApi } from '../api/paymentApi'
import RouteProgress from '../components/RouteProgress.jsx'
import Loader from '../components/Loader.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { RIDE_STATUS_META, PAYMENT_STATUS_META } from '../utils/constants'
import { formatCurrency, formatDate } from '../utils/format'

const pin = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35)"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  })

export default function RideDetails() {
  const { id } = useParams()
  const [ride, setRide] = useState(null)
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    rideApi
      .getRide(id)
      .then((res) => {
        if (!active) return
        setRide(res.data)
      })
      .finally(() => active && setLoading(false))

    paymentApi
      .getRidePayment(id)
      .then((res) => active && setPayment(res.data))
      .catch(() => active && setPayment(null))

    return () => {
      active = false
    }
  }, [id])

  if (loading) return <Loader full label="Loading ride" />
  if (!ride) return <Loader full label="Ride not found" />

  const center = [ride.pickupLatitude, ride.pickupLongitude]

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-500 hover:text-ink-900">
        <ArrowLeft size={15} /> Back
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Ride #{ride.id}</p>
          <h1 className="mt-1 font-display text-2xl font-bold">{formatDate(ride.requestedAt)}</h1>
        </div>
        <StatusBadge meta={RIDE_STATUS_META[ride.status]} fallback={ride.status} />
      </div>

      <div className="card mt-6 p-6">
        <RouteProgress status={ride.status} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="h-64 w-full">
            <MapContainer center={center} zoom={12} scrollWheelZoom={false} dragging={false} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[ride.pickupLatitude, ride.pickupLongitude]} icon={pin('#0F8B8D')} />
              <Marker position={[ride.dropoffLatitude, ride.dropoffLongitude]} icon={pin('#FFB100')} />
              <Polyline
                positions={[
                  [ride.pickupLatitude, ride.pickupLongitude],
                  [ride.dropoffLatitude, ride.dropoffLongitude],
                ]}
                pathOptions={{ color: '#FFB100', weight: 3, dashArray: '2 10' }}
              />
            </MapContainer>
          </div>
          <div className="space-y-3 p-5">
            <div className="flex items-start gap-2 text-sm">
              <Circle size={10} className="mt-1 shrink-0 fill-route-500 text-route-500" />
              <span>{ride.pickupAddress}</span>
            </div>
            <div className="flex items-start gap-2 text-sm">
              <MapPin size={12} className="mt-0.5 shrink-0 text-signal-600" />
              <span>{ride.dropoffAddress}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <p className="eyebrow">Trip</p>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Distance</dt>
                <dd className="flex items-center gap-1 font-semibold">
                  <Gauge size={13} /> {ride.distanceKm ? `${ride.distanceKm} km` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Fare</dt>
                <dd className="font-semibold">{formatCurrency(ride.actualFare ?? ride.estimatedFare)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Requested</dt>
                <dd className="flex items-center gap-1 font-semibold">
                  <Clock size={13} /> {formatDate(ride.requestedAt)}
                </dd>
              </div>
              {ride.completedAt && (
                <div className="flex justify-between">
                  <dt className="text-ink-500">Completed</dt>
                  <dd className="font-semibold">{formatDate(ride.completedAt)}</dd>
                </div>
              )}
              {ride.riderRating && (
                <div className="flex justify-between">
                  <dt className="text-ink-500">Your rating</dt>
                  <dd className="flex items-center gap-1 font-semibold">
                    <Star size={13} className="fill-signal-500 text-signal-500" /> {ride.riderRating}/5
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {ride.driverName && (
            <div className="card p-5">
              <p className="eyebrow">Driver</p>
              <p className="mt-2 text-sm font-semibold">{ride.driverName}</p>
              <p className="text-xs text-ink-400">
                {ride.vehicleModel} · {ride.vehicleNumber}
              </p>
            </div>
          )}

          {payment && (
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Payment</p>
                <StatusBadge meta={PAYMENT_STATUS_META[payment.status]} fallback={payment.status} />
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="text-ink-500">Method</span>
                <span className="font-semibold">{payment.paymentMethod}</span>
              </div>
              <div className="mt-2 flex justify-between text-sm">
                <span className="text-ink-500">Amount</span>
                <span className="font-semibold">{formatCurrency(payment.amount)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
