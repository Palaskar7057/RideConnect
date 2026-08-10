import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { Search, Crosshair, Circle, MapPin } from 'lucide-react'
import { searchAddress, reverseGeocode } from '../utils/geocode'
import { DEFAULT_MAP_CENTER } from '../utils/constants'

const pin = (color) =>
  L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  })

const pickupIcon = pin('#0F8B8D')
const dropoffIcon = pin('#FFB100')

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function FitBounds({ pickup, dropoff }) {
  const map = useMap()
  useEffect(() => {
    if (pickup?.latitude && dropoff?.latitude) {
      map.fitBounds(
        [
          [pickup.latitude, pickup.longitude],
          [dropoff.latitude, dropoff.longitude],
        ],
        { padding: [48, 48], maxZoom: 15 }
      )
    } else if (pickup?.latitude) {
      map.setView([pickup.latitude, pickup.longitude], 14)
    } else if (dropoff?.latitude) {
      map.setView([dropoff.latitude, dropoff.longitude], 14)
    }
  }, [pickup?.latitude, pickup?.longitude, dropoff?.latitude, dropoff?.longitude]) 
  return null
}

function AddressField({ label, icon: Icon, iconColor, point, onSelect, placeholder }) {
  const [query, setQuery] = useState(point?.address || '')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const debounceRef = useRef(null)

  useEffect(() => {
    setQuery(point?.address || '')
  }, [point?.address])

  const handleChange = (e) => {
    const value = e.target.value
    setQuery(value)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const matches = await searchAddress(value)
        setResults(matches)
        setOpen(matches.length > 0)
      } catch {
        setResults([])
      }
    }, 400)
  }

  const pick = (match) => {
    onSelect({ address: match.label, latitude: match.latitude, longitude: match.longitude })
    setQuery(match.label)
    setOpen(false)
  }

  return (
    <div className="relative">
      <label className="label flex items-center gap-1.5">
        <Icon size={12} style={{ color: iconColor }} /> {label}
      </label>
      <div className="relative">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
        <input
          className="input pl-9"
          placeholder={placeholder}
          value={query}
          onChange={handleChange}
          onFocus={() => results.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
      </div>
      {open && (
        <ul className="absolute z-[1000] mt-1 max-h-56 w-full overflow-auto rounded-xl border border-ink-100 bg-white shadow-card">
          {results.map((r, idx) => (
            <li key={idx}>
              <button
                type="button"
                onMouseDown={() => pick(r)}
                className="block w-full px-4 py-2.5 text-left text-sm text-ink-700 hover:bg-ink-50"
              >
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function LocationPicker({ pickup, dropoff, onPickupChange, onDropoffChange }) {
  const [activeField, setActiveField] = useState('pickup')
  const [locating, setLocating] = useState(false)

  const handleMapClick = async (lat, lng) => {
    const setter = activeField === 'pickup' ? onPickupChange : onDropoffChange
    setter({ address: 'Locating address…', latitude: lat, longitude: lng })
    try {
      const address = await reverseGeocode(lat, lng)
      setter({ address, latitude: lat, longitude: lng })
    } catch {
      setter({ address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, latitude: lat, longitude: lng })
    }
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        onPickupChange({ address: 'Locating address…', latitude, longitude })
        try {
          const address = await reverseGeocode(latitude, longitude)
          onPickupChange({ address, latitude, longitude })
        } catch {
          onPickupChange({ address: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`, latitude, longitude })
        }
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div onFocus={() => setActiveField('pickup')} onClick={() => setActiveField('pickup')}>
          <AddressField
            label="Pickup"
            icon={Circle}
            iconColor="#0F8B8D"
            point={pickup}
            onSelect={onPickupChange}
            placeholder="Where should we get you?"
          />
        </div>
        <div onFocus={() => setActiveField('dropoff')} onClick={() => setActiveField('dropoff')}>
          <AddressField
            label="Drop-off"
            icon={MapPin}
            iconColor="#FFB100"
            point={dropoff}
            onSelect={onDropoffChange}
            placeholder="Where are you headed?"
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-ink-400">
        <span>
          Tap the map to set the{' '}
          <button
            type="button"
            onClick={() => setActiveField(activeField === 'pickup' ? 'dropoff' : 'pickup')}
            className="font-semibold text-route-600 underline decoration-dotted underline-offset-2"
          >
            {activeField === 'pickup' ? 'pickup' : 'drop-off'}
          </button>{' '}
          point
        </span>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="flex items-center gap-1 font-semibold text-ink-600 hover:text-ink-900 disabled:opacity-50"
        >
          <Crosshair size={13} /> {locating ? 'Locating…' : 'Use my location'}
        </button>
      </div>

      <div className="h-72 w-full overflow-hidden rounded-2xl border border-ink-100">
        <MapContainer center={DEFAULT_MAP_CENTER} zoom={12} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={handleMapClick} />
          <FitBounds pickup={pickup} dropoff={dropoff} />
          {pickup?.latitude && <Marker position={[pickup.latitude, pickup.longitude]} icon={pickupIcon} />}
          {dropoff?.latitude && <Marker position={[dropoff.latitude, dropoff.longitude]} icon={dropoffIcon} />}
          {pickup?.latitude && dropoff?.latitude && (
            <Polyline
              positions={[
                [pickup.latitude, pickup.longitude],
                [dropoff.latitude, dropoff.longitude],
              ]}
              pathOptions={{ color: '#FFB100', weight: 3, dashArray: '2 10', lineCap: 'round' }}
            />
          )}
        </MapContainer>
      </div>
    </div>
  )
}
