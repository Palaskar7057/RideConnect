import { MapPin, Circle, Star, Gauge } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge.jsx'
import { RIDE_STATUS_META } from '../utils/constants'
import { formatCurrency, formatDate } from '../utils/format'

export default function RideCard({ ride }) {
  return (
    <Link
      to={`/rides/${ride.id}`}
      className="card group block p-5 transition-all hover:-translate-y-0.5 hover:shadow-pop"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">
            Ride #{ride.id} · {formatDate(ride.requestedAt)}
          </p>
          <div className="mt-2 space-y-1.5">
            <div className="flex items-start gap-2 text-sm text-ink-800">
              <Circle size={10} className="mt-1 shrink-0 fill-route-500 text-route-500" />
              <span className="line-clamp-1">{ride.pickupAddress}</span>
            </div>
            <div className="flex items-start gap-2 text-sm text-ink-800">
              <MapPin size={12} className="mt-0.5 shrink-0 text-signal-600" />
              <span className="line-clamp-1">{ride.dropoffAddress}</span>
            </div>
          </div>
        </div>
        <StatusBadge meta={RIDE_STATUS_META[ride.status]} fallback={ride.status} />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-sm">
        <div className="flex items-center gap-4 text-ink-500">
          <span className="flex items-center gap-1">
            <Gauge size={14} /> {ride.distanceKm ? `${ride.distanceKm} km` : '—'}
          </span>
          {ride.riderRating && (
            <span className="flex items-center gap-1">
              <Star size={14} className="fill-signal-500 text-signal-500" /> {ride.riderRating}/5
            </span>
          )}
        </div>
        <span className="font-display font-bold text-ink-900">
          {formatCurrency(ride.actualFare ?? ride.estimatedFare)}
        </span>
      </div>
    </Link>
  )
}
