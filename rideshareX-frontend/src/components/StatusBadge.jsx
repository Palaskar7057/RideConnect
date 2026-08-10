export default function StatusBadge({ meta, fallback }) {
  if (!meta) {
    return <span className="badge bg-ink-100 text-ink-600">{fallback}</span>
  }
  return <span className={`badge ${meta.color}`}>{meta.label}</span>
}
