import { Keyboard, Play } from 'lucide-react'
import type { SessionSize, VocabularyItem } from '../types'

interface FlashcardsPageProps {
  items: VocabularyItem[]
  onStartLesson: (size: SessionSize) => void
}

const SIZES: SessionSize[] = [5, 10, 20]

export function FlashcardsPage({ items, onStartLesson }: FlashcardsPageProps) {
  const available = items.length

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <div className="kw-card-lime mb-4 inline-block px-4 py-2">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-kw-green">
            Flashcards
          </p>
        </div>
        <h1 className="text-4xl font-black tracking-tight text-kw-soft sm:text-5xl">
          Korean typing lesson
        </h1>
        <p className="mt-3 max-w-xl text-base font-bold text-kw-ice">
          Translate English + Myanmar into Hangul by typing. No multiple choice,
          matching, or voice input.
        </p>
      </header>

      <section className="kw-card-orange p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-kw-lime text-kw-green">
            <Play className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-black tracking-tight text-kw-green">
              Start a lesson
            </h2>
            <p className="text-sm font-bold text-kw-green/70">
              {available} mock word{available === 1 ? '' : 's'} · EN + MY → Korean
            </p>
          </div>
          <Keyboard className="hidden h-8 w-8 text-kw-green/40 sm:block" />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {SIZES.map((size) => {
            const capped = Math.min(size, available)
            return (
              <button
                key={size}
                type="button"
                disabled={available === 0}
                onClick={() => onStartLesson(size)}
                className="kw-btn-primary px-5 py-3 text-base disabled:opacity-40"
              >
                {available > 0 && available < size
                  ? `${capped} questions`
                  : `${size} questions`}
              </button>
            )
          })}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-black text-kw-soft">Mock vocabulary pool</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((item, index) => {
            const tones = [
              'kw-card-orange',
              'kw-card',
              'kw-card-mint',
              'kw-card-ice',
              'kw-card-lime',
            ]
            const tone = tones[index % tones.length]
            return (
              <li key={item.id} className={`${tone} px-5 py-4`}>
                <p className="font-black text-kw-green">
                  {item.english}{' '}
                  <span className="font-bold text-kw-green/55">· {item.myanmar}</span>
                </p>
                <p className="mt-1 text-xl font-black text-kw-green">{item.korean}</p>
                {item.romanization && (
                  <p className="text-sm font-bold text-kw-green/50">
                    {item.romanization}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
