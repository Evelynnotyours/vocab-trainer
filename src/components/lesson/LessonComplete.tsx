import { motion } from 'framer-motion'
import { Home, PartyPopper, RotateCcw } from 'lucide-react'

interface LessonCompleteProps {
  totalQuestions: number
  correctCount: number
  xpEarned: number
  accuracy: number
  onPracticeAgain: () => void
  onExit: () => void
}

export function LessonComplete({
  totalQuestions,
  correctCount,
  xpEarned,
  accuracy,
  onPracticeAgain,
  onExit,
}: LessonCompleteProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-kw-green px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 16 }}
        className="kw-card-orange w-full max-w-md p-8 text-center"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-kw-lime"
        >
          <PartyPopper className="h-8 w-8 text-kw-green" />
        </motion.div>

        <h1 className="text-3xl font-black tracking-tight text-kw-green">
          Lesson complete!
        </h1>
        <p className="mt-2 font-extrabold text-kw-green/75">
          Great work practicing your Hangul typing.
        </p>

        <div className="mt-8 grid grid-cols-3 gap-3">
          <Stat label="Score" value={`${correctCount}/${totalQuestions}`} tone="lime" />
          <Stat label="XP" value={`+${xpEarned}`} tone="mint" />
          <Stat label="Accuracy" value={`${accuracy}%`} tone="soft" />
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={onPracticeAgain}
            className="kw-btn-primary flex items-center justify-center gap-2 px-5 py-3"
          >
            <RotateCcw className="h-4 w-4" />
            Practice again
          </button>
          <button
            type="button"
            onClick={onExit}
            className="kw-btn-secondary flex items-center justify-center gap-2 px-5 py-3"
          >
            <Home className="h-4 w-4" />
            Back to Flashcards
          </button>
        </div>
      </motion.div>
    </div>
  )
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: 'lime' | 'mint' | 'ice' | 'soft'
}) {
  const toneClass =
    tone === 'lime'
      ? 'kw-card-lime'
      : tone === 'mint'
        ? 'kw-card-mint'
        : tone === 'soft'
          ? 'kw-card'
          : 'kw-card-ice'

  return (
    <div className={`${toneClass} px-2 py-4`}>
      <p className="text-xs font-extrabold uppercase tracking-wide text-kw-green/65">
        {label}
      </p>
      <p className="mt-1 text-xl font-black text-kw-green">{value}</p>
    </div>
  )
}
