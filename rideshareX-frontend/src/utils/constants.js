export const RIDE_STEPS = ['REQUESTED', 'ACCEPTED', 'DRIVER_ARRIVED', 'STARTED', 'COMPLETED']

export const RIDE_STATUS_META = {
  REQUESTED: { label: 'Finding a driver', color: 'text-signal-700 bg-signal-50' },
  ACCEPTED: { label: 'Driver assigned', color: 'text-route-700 bg-route-50' },
  DRIVER_ARRIVED: { label: 'Driver has arrived', color: 'text-route-700 bg-route-50' },
  STARTED: { label: 'On the way', color: 'text-route-700 bg-route-50' },
  COMPLETED: { label: 'Completed', color: 'text-ink-700 bg-ink-100' },
  CANCELLED: { label: 'Cancelled', color: 'text-alert bg-red-50' },
}

export const DRIVER_STATUS_META = {
  ONLINE: { label: 'Online', color: 'text-route-700 bg-route-50' },
  OFFLINE: { label: 'Offline', color: 'text-ink-500 bg-ink-100' },
  ON_TRIP: { label: 'On a trip', color: 'text-signal-700 bg-signal-50' },
}

export const VERIFICATION_META = {
  PENDING: { label: 'Pending review', color: 'text-signal-700 bg-signal-50' },
  VERIFIED: { label: 'Verified', color: 'text-route-700 bg-route-50' },
  REJECTED: { label: 'Rejected', color: 'text-alert bg-red-50' },
}

export const PAYMENT_STATUS_META = {
  PENDING: { label: 'Pending', color: 'text-signal-700 bg-signal-50' },
  COMPLETED: { label: 'Completed', color: 'text-route-700 bg-route-50' },
  FAILED: { label: 'Failed', color: 'text-alert bg-red-50' },
  REFUNDED: { label: 'Refunded', color: 'text-ink-700 bg-ink-100' },
}

export const PAYMENT_METHODS = ['CASH', 'CARD', 'WALLET', 'UPI']

export const DEFAULT_MAP_CENTER = [18.5204, 73.8567]
