import { Check, MapPin, Search, Car, Flag } from 'lucide-react'
import { RIDE_STEPS } from '../utils/constants'

const ICONS = {
  REQUESTED: Search,
  ACCEPTED: Check,
  DRIVER_ARRIVED: MapPin,
  STARTED: Car,
  COMPLETED: Flag,
}

const STEP_LABELS = {
  REQUESTED: 'Requested',
  ACCEPTED: 'Accepted',
  DRIVER_ARRIVED: 'Arrived',
  STARTED: 'On trip',
  COMPLETED: 'Done',
}

export default function RouteProgress({ status }) {
  if (status === 'CANCELLED') {
    return (
      <div className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-alert">
        <span className="h-2 w-2 rounded-full bg-alert" /> Ride cancelled
      </div>
    )
  }

  const currentIndex = Math.max(RIDE_STEPS.indexOf(status), 0)

  return (
    <div className="w-full">
      <div className="relative flex items-center justify-between">
        <div className="absolute left-0 right-0 top-4 h-0.5 bg-ink-100" />
        <div
          className="absolute left-0 top-4 h-0.5 bg-route-500 transition-all duration-700 ease-out"
          style={{ width: `${(currentIndex / (RIDE_STEPS.length - 1)) * 100}%` }}
        />
        {RIDE_STEPS.map((step, idx) => {
          const Icon = ICONS[step]
          const done = idx < currentIndex
          const active = idx === currentIndex
          return (
            <div key={step} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  done
                    ? 'border-route-500 bg-route-500 text-white'
                    : active
                    ? 'border-signal-500 bg-signal-500 text-ink-900 animate-pulseDot'
                    : 'border-ink-200 bg-white text-ink-300'
                }`}
              >
                <Icon size={14} strokeWidth={2.5} />
              </div>
              <span
                className={`text-[11px] font-semibold uppercase tracking-wide ${
                  done || active ? 'text-ink-800' : 'text-ink-300'
                }`}
              >
                {STEP_LABELS[step]}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
