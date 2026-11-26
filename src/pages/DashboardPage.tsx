import { BookOpen, Brain, Library, Sparkles, Target } from 'lucide-react'
import type { ReactNode } from 'react'
import type { VocabularyItem } from '../types'

interface DashboardPageProps {
  items: VocabularyItem[]
  practiceableCount: number
  totalXp: number
  streak?: number
  onOpenFlashcards: () => void
  onOpenVocabulary: () => void
  onOpenReview: () => void
}

export function DashboardPage({
  items,
  practiceableCount,
  totalXp,
  streak = 0,
  onOpenFlashcards,
  onOpenVocabulary,
  onOpenReview,
}: DashboardPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <span className="kw-accent-bar mb-4" aria-hidden />
        <h1 className="text-4xl font-black tracking-tight text-kw-soft sm:text-5xl">
          Dashboard
        </h1>
        <p className="mt-3 max-w-lg text-base font-bold text-kw-ice">
          Practice Korean by typing Hangul from English and Myanmar prompts.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          tone="lime"
          icon={<BookOpen className="h-5 w-5" />}
          label="Saved words"
          value={String(items.length)}
        />
        <StatCard
          tone="ice"
          icon={<Target className="h-5 w-5" />}
          label="Ready to practice"
          value={String(practiceableCount)}
        />
        <StatCard
          tone="orange"
          icon={<Sparkles className="h-5 w-5" />}
          label={`Total XP · ${streak} day streak`}
          value={String(totalXp)}
        />
      </div>

      <section className="kw-card mt-8 p-6 sm:p-8">
        <div className="mb-1 flex items-center gap-2">
          <span className="kw-accent-dot" aria-hidden />
          <p className="text-xs font-extrabold uppercase tracking-wide text-kw-orange">
            Next up
          </p>
        </div>
        <h2 className="text-2xl font-black tracking-tight text-kw-green">
          Continue practicing
        </h2>
        <p className="mt-2 text-sm font-extrabold text-kw-green/70">
          Open Flashcards for practice setup, or Smart Review for difficult words.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenFlashcards}
            className="kw-btn-primary px-6 py-3 text-base"
          >
            Go to Flashcards
          </button>
          <button
            type="button"
            onClick={onOpenReview}
            className="kw-btn-secondary inline-flex items-center gap-2 px-6 py-3 text-base"
          >
            <Brain className="h-4 w-4" />
            Smart Review
          </button>
          <button
            type="button"
            onClick={onOpenVocabulary}
            className="kw-btn-secondary inline-flex items-center gap-2 px-6 py-3 text-base"
          >
            <Library className="h-4 w-4" />
            My Vocabulary
          </button>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black text-kw-soft">Recent vocabulary</h2>
          <button
            type="button"
            onClick={onOpenVocabulary}
            className="text-sm font-extrabold text-kw-lime underline"
          >
            Manage all
          </button>
        </div>
        {items.length === 0 ? (
          <div className="kw-card px-5 py-8 text-center font-bold text-kw-green/70">
            No words yet — add vocabulary to get started.
          </div>
        ) : (
          <ul className="space-y-3">
            {items.slice(0, 5).map((item, index) => {
              const tones = [
                'kw-card',
                'kw-card-mint',
                'kw-card-ice',
                'kw-card-lime',
                'kw-card-orange',
              ]
              return (
                <li
                  key={item.id}
                  className={`px-5 py-4 ${tones[index % tones.length]}`}
                >
                  <span className="font-black text-kw-green">{item.english}</span>
                  <span className="font-bold text-kw-green/60">
                    {' '}
                    · {item.myanmar || '—'}
                  </span>
                  <span className="mt-1 block text-lg font-black text-kw-green">
                    {item.koreanConfirmed ? item.korean : '번역 대기'}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode
  label: string
  value: string
  tone: 'lime' | 'ice' | 'mint' | 'orange'
}) {
  const toneClass =
    tone === 'lime'
      ? 'kw-card-lime'
      : tone === 'ice'
        ? 'kw-card-ice'
        : tone === 'orange'
          ? 'kw-card-orange'
          : 'kw-card-mint'

  return (
    <div className={`${toneClass} px-5 py-6`}>
      <div className="mb-3 text-kw-green">{icon}</div>
      <p className="text-xs font-extrabold uppercase tracking-wide text-kw-green/70">
        {label}
      </p>
      <p className="mt-1 text-3xl font-black tracking-tight text-kw-green">
        {value}
      </p>
    </div>
  )
}
