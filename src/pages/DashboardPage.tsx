import { BookOpen, Sparkles, Target } from 'lucide-react'
import type { ReactNode } from 'react'
import type { VocabularyItem } from '../types'

interface DashboardPageProps {
  items: VocabularyItem[]
  onOpenFlashcards: () => void
}

export function DashboardPage({ items, onOpenFlashcards }: DashboardPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8">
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
          label="Mock words"
          value={String(items.length)}
        />
        <StatCard
          tone="ice"
          icon={<Target className="h-5 w-5" />}
          label="Practice mode"
          value="Typing"
        />
        <StatCard
          tone="orange"
          icon={<Sparkles className="h-5 w-5" />}
          label="XP per correct"
          value="+10"
        />
      </div>

      <section className="kw-card-orange mt-8 p-6 sm:p-8">
        <h2 className="text-2xl font-black tracking-tight text-kw-green">
          Continue practicing
        </h2>
        <p className="mt-2 text-sm font-extrabold text-kw-green/75">
          Open Flashcards to start a 5, 10, or 20 question Hangul typing lesson.
        </p>
        <button
          type="button"
          onClick={onOpenFlashcards}
          className="kw-btn-primary mt-6 px-6 py-3 text-base"
        >
          Go to Flashcards
        </button>
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-black text-kw-soft">Recent vocabulary</h2>
        <ul className="space-y-3">
          {items.slice(0, 5).map((item, index) => {
            const tones = [
              'kw-card-orange',
              'kw-card-mint',
              'kw-card-ice',
              'kw-card-lime',
              'kw-card',
            ]
            return (
            <li
              key={item.id}
              className={`px-5 py-4 ${tones[index % tones.length]}`}
            >
              <span className="font-black text-kw-green">{item.english}</span>
              <span className="font-bold text-kw-green/60"> · {item.myanmar}</span>
              <span className="mt-1 block text-lg font-black text-kw-green">
                {item.korean}
              </span>
            </li>
            )
          })}
        </ul>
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
