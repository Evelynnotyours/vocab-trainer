import { motion } from 'framer-motion'
import { Home, PartyPopper, RotateCcw, Target } from 'lucide-react'

interface LessonCompleteProps {
  totalQuestions: number
  correctCount: number
  incorrectCount: number
  xpEarned: number
  accuracy: number
  learnedLabels: string[]
  needsPracticeLabels: string[]
  onPracticeAgain: () => void
  onReviewMistakes: () => void
  onBackToDashboard: () => void
}

export function LessonComplete({
  totalQuestions,
  correctCount,
  incorrectCount,
  xpEarned,
  accuracy,
  learnedLabels,
  needsPracticeLabels,
  onPracticeAgain,
  onReviewMistakes,
  onBackToDashboard,
}: LessonCompleteProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-kw-green px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 16 }}
        className="kw-card w-full max-w-lg p-8 text-center"
      >
        <motion.div
          animate={{ y: [0, -8, 0], rotate: [0, -6, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-kw-lime"
        >
          <PartyPopper className="h-8 w-8 text-kw-green" />
        </motion.div>

        <h1 className="text-3xl font-black tracking-tight text-kw-green">
          Congratulations!
        </h1>
        <p className="mt-2 font-extrabold text-kw-green/75">
          Lesson complete — keep building your Hangul typing streak.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="XP" value={`+${xpEarned}`} tone="lime" />
          <Stat label="Correct" value={String(correctCount)} tone="mint" />
          <Stat label="Incorrect" value={String(incorrectCount)} tone="soft" />
          <Stat label="Accuracy" value={`${accuracy}%`} tone="ice" />
        </div>

        <p className="mt-3 text-sm font-bold text-kw-green/60">
          {correctCount}/{totalQuestions} questions answered correctly
        </p>

        {learnedLabels.length > 0 && (
          <WordList title="Words learned" words={learnedLabels} tone="mint" />
        )}
        {needsPracticeLabels.length > 0 && (
          <WordList
            title="Needs more practice"
            words={needsPracticeLabels}
            tone="orange"
          />
        )}

        <div className="mt-8 flex flex-col gap-3">
          <button
            type="button"
            onClick={onPracticeAgain}
            className="kw-btn-primary flex items-center justify-center gap-2 px-5 py-3"
          >
            <RotateCcw className="h-4 w-4" />
            Practice Again
          </button>
          <button
            type="button"
            onClick={onReviewMistakes}
            disabled={needsPracticeLabels.length === 0}
            className="kw-btn-secondary flex items-center justify-center gap-2 px-5 py-3 disabled:opacity-40"
          >
            <Target className="h-4 w-4" />
            Review Mistakes
          </button>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="kw-btn-secondary flex items-center justify-center gap-2 px-5 py-3"
          >
            <Home className="h-4 w-4" />
            Back to Dashboard
          </button>
        </div>
      </motion.div>
    </div>
  )
}

function WordList({
  title,
  words,
  tone,
}: {
  title: string
  words: string[]
  tone: 'mint' | 'orange'
}) {
  return (
    <div
      className={`mt-5 rounded-[1.25rem] px-4 py-3 text-left ${
        tone === 'mint' ? 'bg-kw-mint' : 'bg-kw-orange/20'
      }`}
    >
      <p className="text-xs font-extrabold uppercase text-kw-green/70">{title}</p>
      <p className="mt-1 text-sm font-bold text-kw-green">
        {words.slice(0, 8).join(' · ')}
        {words.length > 8 ? ` · +${words.length - 8} more` : ''}
      </p>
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
          ? 'bg-[#eef6ef] rounded-[1.25rem]'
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
