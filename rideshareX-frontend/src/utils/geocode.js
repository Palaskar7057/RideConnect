

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org'

export async function searchAddress(query) {
  if (!query || query.trim().length < 3) return []
  const url = `${NOMINATIM_BASE}/search?format=jsonv2&addressdetails=0&limit=5&q=${encodeURIComponent(
    query
  )}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('Address search failed')
  const data = await res.json()
  return data.map((item) => ({
    label: item.display_name,
    latitude: parseFloat(item.lat),
    longitude: parseFloat(item.lon),
  }))
}

export async function reverseGeocode(lat, lon) {
  const url = `${NOMINATIM_BASE}/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('Reverse geocoding failed')
  const data = await res.json()
  return data.display_name || `${lat.toFixed(5)}, ${lon.toFixed(5)}`
}
