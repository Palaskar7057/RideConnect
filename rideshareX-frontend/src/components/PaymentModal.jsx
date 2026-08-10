import { useState } from 'react'
import { X, Wallet, CreditCard, Smartphone, Banknote } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatCurrency } from '../utils/format'

const METHODS = [
  { key: 'CASH', label: 'Cash', icon: Banknote },
  { key: 'CARD', label: 'Card', icon: CreditCard },
  { key: 'UPI', label: 'UPI', icon: Smartphone },
  { key: 'WALLET', label: 'Wallet', icon: Wallet },
]

export default function PaymentModal({ open, amount, onClose, onSubmit, submitting }) {
  const [method, setMethod] = useState('UPI')

  if (!open) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[1100] flex items-center justify-center bg-ink-900/50 px-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          onClick={(e) => e.stopPropagation()}
          className="card w-full max-w-sm p-6"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="eyebrow">Complete payment</p>
              <h3 className="mt-1 font-display text-2xl font-bold">{formatCurrency(amount)}</h3>
            </div>
            <button type="button" onClick={onClose} className="text-ink-400 hover:text-ink-900">
              <X size={18} />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {METHODS.map(({ key, label, icon: Icon }) => (
              <button
                type="button"
                key={key}
                onClick={() => setMethod(key)}
                className={`flex flex-col items-center gap-2 rounded-xl border-2 px-4 py-4 text-sm font-semibold transition-colors ${
                  method === key
                    ? 'border-signal-500 bg-signal-50 text-ink-900'
                    : 'border-ink-100 text-ink-500 hover:border-ink-200'
                }`}
              >
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={() => onSubmit(method)}
            className="btn-primary mt-6 w-full"
          >
            {submitting ? 'Processing…' : `Pay ${formatCurrency(amount)}`}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
