import { Settings, X } from 'lucide-react'
import { LessonProgress } from './LessonProgress'

interface LessonHeaderProps {
  current: number
  total: number
  onClose: () => void
  onOpenSettings: () => void
}

export function LessonHeader({
  current,
  total,
  onClose,
  onOpenSettings,
}: LessonHeaderProps) {
  return (
    <header className="flex items-center gap-3 px-4 py-4 sm:px-6">
      <button
        type="button"
        onClick={onClose}
        className="flex h-11 w-11 items-center justify-center rounded-[1.1rem] bg-white/10 text-kw-soft transition hover:bg-kw-lime hover:text-kw-green"
        aria-label="Close lesson"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1">
        <LessonProgress current={current} total={total} />
      </div>

      <span className="shrink-0 rounded-full bg-kw-ice px-3 py-1 text-sm font-black tabular-nums text-kw-green">
        {current} / {total}
      </span>

      <button
        type="button"
        onClick={onOpenSettings}
        className="flex h-11 w-11 items-center justify-center rounded-[1.1rem] bg-white/10 text-kw-soft transition hover:bg-kw-lime hover:text-kw-green"
        aria-label="Settings"
      >
        <Settings className="h-5 w-5" />
      </button>
    </header>
  )
}
