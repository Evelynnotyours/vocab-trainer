import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, XCircle } from 'lucide-react'
import type { FeedbackStatus } from '../../types'

interface AnswerFeedbackProps {
  status: FeedbackStatus
  correctAnswer?: string
  xpAwarded?: number
  onContinue: () => void
  onRetry: () => void
}

export function AnswerFeedback({
  status,
  correctAnswer,
  xpAwarded = 10,
  onContinue,
  onRetry,
}: AnswerFeedbackProps) {
  return (
    <AnimatePresence mode="wait">
      {status === 'correct' && (
        <motion.div
          key="correct"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed inset-x-0 bottom-0 z-20 bg-kw-mint px-4 py-5 sm:px-6"
        >
          <div className="mx-auto flex w-full max-w-xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <motion.div
                initial={{ scale: 0.5, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 14 }}
              >
                <CheckCircle2 className="h-9 w-9 text-kw-green" />
              </motion.div>
              <div>
                <p className="text-xl font-black tracking-tight text-kw-green">
                  Excellent!
                </p>
                <p className="text-sm font-extrabold text-kw-green/70">
                  +{xpAwarded} XP
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onContinue}
              className="kw-btn-primary px-8 py-3 text-lg"
            >
              Continue
            </button>
          </div>
        </motion.div>
      )}

      {status === 'incorrect' && (
        <motion.div
          key="incorrect"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="fixed inset-x-0 bottom-0 z-20 bg-kw-orange px-4 py-5 sm:px-6"
        >
          <div className="mx-auto flex w-full max-w-xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <XCircle className="h-9 w-9 shrink-0 text-white" />
              <div>
                <p className="text-xl font-black tracking-tight text-white">
                  Not quite
                </p>
                <p className="text-sm font-bold text-white/90">
                  Correct answer:{' '}
                  <span className="font-black">{correctAnswer}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-[1.25rem] bg-kw-soft px-8 py-3 text-lg font-black text-kw-orange transition hover:brightness-105"
            >
              Try again
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
