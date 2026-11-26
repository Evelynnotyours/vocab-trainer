import { Brain, RefreshCw, Sparkles, Target } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { learningApi, type ApiReviewItem } from '../services/learningApi'
import type { PracticeMode, QuestionCount, VocabularyItem, WordMasteryStatus } from '../types'

interface SmartReviewPageProps {
  practiceable: VocabularyItem[]
  onStartLesson: (options: {
    mode: PracticeMode
    questionCount: QuestionCount
    selectedIds?: string[]
  }) => void
  onOpenFlashcards: () => void
}

const STATUS_META: Record<
  WordMasteryStatus,
  { label: string; tone: string; description: string }
> = {
  new: {
    label: 'New',
    tone: 'kw-card-ice',
    description: 'Never practiced yet',
  },
  learning: {
    label: 'Learning',
    tone: 'kw-card-mint',
    description: 'Practiced but not consistent',
  },
  difficult: {
    label: 'Difficult',
    tone: 'kw-card-orange',
    description: 'Frequently missed — prioritize these',
  },
  mastered: {
    label: 'Mastered',
    tone: 'kw-card-lime',
    description: 'Consistently correct',
  },
}

export function SmartReviewPage({
  practiceable,
  onStartLesson,
  onOpenFlashcards,
}: SmartReviewPageProps) {
  const [review, setReview] = useState<ApiReviewItem[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    learningApi
      .review()
      .then((rows) => {
        if (alive) setReview(rows)
      })
      .catch((err: unknown) => {
        if (alive) {
          setError(err instanceof Error ? err.message : 'Failed to load review')
        }
      })
    return () => {
      alive = false
    }
  }, [practiceable.length])

  const groups = useMemo(() => {
    const g: Record<WordMasteryStatus, string[]> = {
      new: [],
      learning: [],
      difficult: [],
      mastered: [],
    }
    for (const row of review) {
      g[row.status]?.push(row.vocabulary_id)
    }
    return g
  }, [review])

  const byId = useMemo(
    () => new Map(practiceable.map((v) => [v.id, v])),
    [practiceable],
  )

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-[1.25rem] bg-kw-lime px-4 py-2">
          <span className="kw-accent-dot" aria-hidden />
          <Brain className="h-4 w-4 text-kw-green" />
          <p className="text-xs font-black uppercase tracking-[0.18em] text-kw-green">
            Smart Review
          </p>
        </div>
        <span className="kw-accent-bar mb-4" aria-hidden />
        <h1 className="text-4xl font-black tracking-tight text-kw-soft sm:text-5xl">
          Learning progress
        </h1>
        <p className="mt-3 max-w-xl font-bold text-kw-ice">
          Classifications come from PostgreSQL attempt history and review schedule.
        </p>
        {error && (
          <p className="mt-3 rounded-[1rem] bg-kw-orange/20 px-3 py-2 text-sm font-bold text-kw-orange">
            {error}
          </p>
        )}
      </header>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(STATUS_META) as WordMasteryStatus[]).map((status) => (
          <div key={status} className={`${STATUS_META[status].tone} px-4 py-5`}>
            <p className="text-xs font-extrabold uppercase text-kw-green/65">
              {STATUS_META[status].label}
            </p>
            <p className="mt-1 text-3xl font-black text-kw-green">
              {groups[status].length}
            </p>
            <p className="mt-1 text-xs font-bold text-kw-green/60">
              {STATUS_META[status].description}
            </p>
          </div>
        ))}
      </div>

      <section className="kw-card mb-8 p-5 sm:p-6">
        <h2 className="text-lg font-black text-kw-green">Quick practice</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={groups.difficult.length === 0}
            onClick={() =>
              onStartLesson({ mode: 'difficult', questionCount: 10 })
            }
            className="inline-flex items-center gap-2 rounded-[1.25rem] bg-kw-orange px-4 py-3 font-black text-kw-green transition hover:brightness-105 disabled:opacity-40"
          >
            <Target className="h-4 w-4" />
            Practice difficult
          </button>
          <button
            type="button"
            disabled={groups.difficult.length + groups.learning.length === 0}
            onClick={() =>
              onStartLesson({ mode: 'mistakes', questionCount: 10 })
            }
            className="kw-btn-secondary inline-flex items-center gap-2 px-4 py-3 disabled:opacity-40"
          >
            <RefreshCw className="h-4 w-4" />
            Review mistakes
          </button>
          <button
            type="button"
            disabled={groups.mastered.length === 0}
            onClick={() =>
              onStartLesson({
                mode: 'selected',
                questionCount: 'all',
                selectedIds: groups.mastered,
              })
            }
            className="kw-btn-secondary inline-flex items-center gap-2 px-4 py-3 disabled:opacity-40"
          >
            <Sparkles className="h-4 w-4" />
            Retry mastered
          </button>
          <button
            type="button"
            onClick={onOpenFlashcards}
            className="kw-btn-secondary px-4 py-3"
          >
            Open practice setup
          </button>
        </div>
      </section>

      {(Object.keys(STATUS_META) as WordMasteryStatus[]).map((status) => {
        const ids = groups[status]
        if (ids.length === 0) return null
        return (
          <section key={status} className="mb-8">
            <h2 className="mb-3 text-xl font-black text-kw-soft">
              {STATUS_META[status].label}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {ids.map((id) => {
                const item = byId.get(id)
                const row = review.find((x) => x.vocabulary_id === id)
                if (!item) return null
                return (
                  <li key={id} className={`${STATUS_META[status].tone} px-4 py-4`}>
                    <p className="font-black text-kw-green">
                      {item.english}{' '}
                      <span className="font-bold text-kw-green/55">
                        · {item.myanmar || '—'}
                      </span>
                    </p>
                    <p className="text-xl font-black text-kw-green">{item.korean}</p>
                    <p className="mt-1 text-xs font-bold text-kw-green/60">
                      ✓ {row?.correct_count ?? 0} · ✗ {row?.incorrect_count ?? 0}
                    </p>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
