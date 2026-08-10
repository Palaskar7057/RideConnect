import { useState } from 'react'
import { Star, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function RatingModal({ open, onClose, onSubmit, submitting }) {
  const [rating, setRating] = useState(5)
  const [hovered, setHovered] = useState(0)
  const [review, setReview] = useState('')

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ rating, review })
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[1100] flex items-center justify-center bg-ink-900/50 px-4"
        onClick={onClose}
      >
        <motion.form
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          onClick={(e) => e.stopPropagation()}
          onSubmit={handleSubmit}
          className="card w-full max-w-sm p-6"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="eyebrow">Rate your ride</p>
              <h3 className="mt-1 text-lg font-bold">How was the trip?</h3>
            </div>
            <button type="button" onClick={onClose} className="text-ink-400 hover:text-ink-900">
              <X size={18} />
            </button>
          </div>

          <div className="mt-5 flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onMouseEnter={() => setHovered(star)}
                onMouseLeave={() => setHovered(0)}
                onClick={() => setRating(star)}
              >
                <Star
                  size={32}
                  className={
                    (hovered || rating) >= star
                      ? 'fill-signal-500 text-signal-500'
                      : 'fill-transparent text-ink-200'
                  }
                />
              </button>
            ))}
          </div>

          <textarea
            className="input mt-5 min-h-[80px] resize-none"
            placeholder="Leave a note for your driver (optional)"
            value={review}
            onChange={(e) => setReview(e.target.value)}
          />

          <button type="submit" disabled={submitting} className="btn-primary mt-5 w-full">
            {submitting ? 'Submitting…' : 'Submit rating'}
          </button>
        </motion.form>
      </motion.div>
    </AnimatePresence>
  )
}
