export default function StatCard({ icon: Icon, label, value, accent = 'text-ink-900' }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink-50">
        <Icon size={20} className={accent} />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
        <p className="font-display text-xl font-bold text-ink-900">{value}</p>
      </div>
    </div>
  )
}
