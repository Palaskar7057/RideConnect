import { format, formatDistanceToNow } from 'date-fns'

export const formatCurrency = (value) => {
  if (value === null || value === undefined) return '—'
  return `₹${Number(value).toFixed(2)}`
}

export const formatDate = (value) => {
  if (!value) return '—'
  try {
    return format(new Date(value), 'd MMM yyyy, h:mm a')
  } catch {
    return value
  }
}

export const formatRelative = (value) => {
  if (!value) return '—'
  try {
    return formatDistanceToNow(new Date(value), { addSuffix: true })
  } catch {
    return value
  }
}

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
