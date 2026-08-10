export default function Loader({ full, label = 'Loading' }) {
  const content = (
    <div className="flex flex-col items-center gap-3 text-ink-500">
      <div className="relative h-2 w-40 overflow-hidden rounded-full bg-ink-100">
        <div className="route-line route-line-animated absolute inset-0 text-signal-500" />
      </div>
      <p className="text-sm font-medium">{label}…</p>
    </div>
  )

  if (full) {
    return <div className="flex min-h-[60vh] w-full items-center justify-center">{content}</div>
  }
  return <div className="flex w-full items-center justify-center py-10">{content}</div>
}
