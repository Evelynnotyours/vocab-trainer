import { motion } from 'framer-motion'

interface LessonProgressProps {
  current: number
  total: number
}

export function LessonProgress({ current, total }: LessonProgressProps) {
  const pct = total > 0 ? Math.min((current / total) * 100, 100) : 0

  return (
    <div
      className="h-3.5 w-full overflow-hidden rounded-full bg-white/15"
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <motion.div
        className="h-full rounded-full bg-kw-lime"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
    </div>
  )
}
