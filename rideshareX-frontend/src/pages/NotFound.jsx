import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-100 text-ink-400">
        <Compass size={26} />
      </div>
      <h1 className="font-display text-2xl font-bold">Off the route</h1>
      <p className="text-sm text-ink-500">This page doesn't exist. Let's get you back on track.</p>
      <Link to="/" className="btn-primary">
        Back to home
      </Link>
    </div>
  )
}
