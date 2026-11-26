import { Clock3, Play } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { VocabularyEmptyState } from '../components/vocab/VocabularyEmptyState'
import type { VocabFolder } from '../services/folderApi'
import {
  estimateSessionMinutes,
  resolvePracticePool,
  resolveQuestionCount,
} from '../services/questionGenerationService'
import type {
  PracticeMode,
  QuestionCount,
  VocabularyItem,
} from '../types'

interface FlashcardsPageProps {
  items: VocabularyItem[]
  practiceable: VocabularyItem[]
  folders: VocabFolder[]
  onStartLesson: (options: {
    mode: PracticeMode
    questionCount: QuestionCount
    selectedIds?: string[]
    folderId?: string
  }) => void
  onAddVocabulary: () => void
  initialFolderId?: string | null
}

const MODES: { id: PracticeMode; label: string; hint: string }[] = [
  { id: 'all', label: 'Practice All Words', hint: 'Full confirmed deck' },
  { id: 'folder', label: 'Practice Folder', hint: 'One saved folder' },
  { id: 'selected', label: 'Practice Selected Words', hint: 'Tap cards below' },
  { id: 'difficult', label: 'Practice Difficult Words', hint: 'From Smart Review' },
  { id: 'mistakes', label: 'Review Mistakes', hint: 'Previous wrong answers' },
]

const COUNTS: { id: QuestionCount; label: string }[] = [
  { id: 5, label: '5 Questions' },
  { id: 10, label: '10 Questions' },
  { id: 20, label: '20 Questions' },
  { id: 'all', label: 'All Available Words' },
]

export function FlashcardsPage({
  items,
  practiceable,
  folders,
  onStartLesson,
  onAddVocabulary,
  initialFolderId = null,
}: FlashcardsPageProps) {
  const [mode, setMode] = useState<PracticeMode>(
    initialFolderId ? 'folder' : 'all',
  )
  const [questionCount, setQuestionCount] = useState<QuestionCount>(10)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [folderId, setFolderId] = useState<string>(
    initialFolderId ?? folders[0]?.id ?? '',
  )
  const userId = practiceable[0]?.userId ?? 'local-user'

  useEffect(() => {
    if (initialFolderId) {
      setMode('folder')
      setFolderId(initialFolderId)
    }
  }, [initialFolderId])

  useEffect(() => {
    if (mode === 'folder' && !folderId && folders[0]) {
      setFolderId(folders[0].id)
    }
  }, [mode, folderId, folders])

  const pool = useMemo(
    () =>
      resolvePracticePool({
        vocab: practiceable,
        userId,
        mode,
        selectedIds,
        folderId: mode === 'folder' ? folderId : undefined,
      }),
    [mode, practiceable, selectedIds, folderId, userId],
  )

  const sessionSize = resolveQuestionCount(questionCount, pool.length)
  const minutes = estimateSessionMinutes(sessionSize)
  const canStart = sessionSize > 0

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Header />
        <VocabularyEmptyState
          title="No saved words yet"
          description="Add vocabulary first, then come back to practice Hangul typing."
          onAdd={onAddVocabulary}
        />
      </div>
    )
  }

  if (practiceable.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Header />
        <VocabularyEmptyState
          title="Nothing ready to practice"
          description="Add Korean Hangul in My Vocabulary before starting a lesson."
          onAdd={onAddVocabulary}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Header />

      <section className="kw-card p-5 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-kw-mint text-kw-green">
            <Play className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-kw-green">
              Practice setup
            </h2>
            <p className="text-sm font-bold text-kw-green/70">
              {practiceable.length} confirmed words available
            </p>
          </div>
        </div>

        <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-kw-green/60">
          Practice mode
        </h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => {
            const warm = m.id === 'difficult' || m.id === 'mistakes'
            const selected = mode === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-[1.25rem] px-4 py-3 text-left ${
                  selected
                    ? warm
                      ? 'bg-kw-orange text-kw-green'
                      : 'bg-kw-lime text-kw-green'
                    : warm
                      ? 'bg-kw-orange/15 text-kw-green'
                      : 'bg-[#eef6ef] text-kw-green'
                }`}
              >
                <p className="font-black">{m.label}</p>
                <p className="text-xs font-bold opacity-70">{m.hint}</p>
              </button>
            )
          })}
        </div>

        {mode === 'folder' && (
          <div className="mt-4">
            <h3 className="mb-2 text-sm font-extrabold uppercase tracking-wide text-kw-green/60">
              Folder
            </h3>
            {folders.length === 0 ? (
              <p className="rounded-[1rem] bg-kw-orange/15 px-3 py-2 text-sm font-bold text-kw-orange">
                Create a folder in My Vocabulary first.
              </p>
            ) : (
              <select
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="field-input"
              >
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name} ({folder.wordCount})
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

        <h3 className="mb-2 mt-5 text-sm font-extrabold uppercase tracking-wide text-kw-green/60">
          Question count
        </h3>
        <div className="flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <button
              key={String(c.id)}
              type="button"
              onClick={() => setQuestionCount(c.id)}
              className={`rounded-full px-4 py-2 text-sm font-extrabold ${
                questionCount === c.id
                  ? 'bg-kw-lime text-kw-green'
                  : 'bg-[#eef6ef] text-kw-green'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Meta label="Available" value={String(practiceable.length)} />
          <Meta
            label="In this session"
            value={String(sessionSize)}
          />
          <Meta
            label="Est. time"
            value={`${minutes} min`}
            icon={<Clock3 className="h-3.5 w-3.5" />}
          />
        </div>

        {mode === 'selected' && (
          <p className="mt-3 text-sm font-bold text-kw-green/70">
            Selected: {selectedIds.length} word{selectedIds.length === 1 ? '' : 's'}
          </p>
        )}

        {!canStart && (
          <p className="mt-3 rounded-[1rem] bg-kw-orange/15 px-3 py-2 text-sm font-bold text-kw-orange">
            No eligible words for this mode. Try Practice All or add more vocabulary.
          </p>
        )}

        <button
          type="button"
          disabled={!canStart}
          onClick={() =>
            onStartLesson({
              mode,
              questionCount,
              selectedIds: mode === 'selected' ? selectedIds : undefined,
              folderId: mode === 'folder' ? folderId : undefined,
            })
          }
          className="kw-btn-primary mt-6 w-full py-3 text-lg disabled:opacity-40"
        >
          Start lesson
        </button>
      </section>

      {(mode === 'selected' || mode === 'all') && (
        <section className="mt-8">
          <h2 className="mb-3 text-xl font-black text-kw-soft">
            {mode === 'selected' ? 'Select words' : 'Practice pool'}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {practiceable.map((item, index) => {
              const tones = [
                'kw-card',
                'kw-card-mint',
                'kw-card-ice',
                'kw-card-lime',
              ]
              const selected = selectedIds.includes(item.id)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (mode !== 'selected') setMode('selected')
                      toggleSelect(item.id)
                    }}
                    className={`${tones[index % tones.length]} w-full px-5 py-4 text-left transition ${
                      selected
                        ? 'ring-2 ring-kw-lime ring-offset-2 ring-offset-kw-green'
                        : ''
                    }`}
                  >
                    <p className="text-xs font-extrabold uppercase text-kw-green/50">
                      {item.category}
                    </p>
                    <p className="font-black text-kw-green">
                      {item.english}{' '}
                      <span className="font-bold text-kw-green/55">
                        · {item.myanmar || '—'}
                      </span>
                    </p>
                    <p className="mt-1 text-xl font-black text-kw-green">
                      {item.korean}
                    </p>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

function Header() {
  return (
    <header className="mb-8">
      <div className="mb-4 inline-flex items-center gap-2 rounded-[1.25rem] bg-kw-lime px-4 py-2">
        <span className="kw-accent-dot" aria-hidden />
        <p className="text-xs font-black uppercase tracking-[0.18em] text-kw-green">
          Flashcards
        </p>
      </div>
      <h1 className="text-4xl font-black tracking-tight text-kw-soft sm:text-5xl">
        Korean typing lesson
      </h1>
      <p className="mt-3 max-w-xl text-base font-bold text-kw-ice">
        Choose a practice mode, then type Hangul from English + Myanmar prompts.
      </p>
    </header>
  )
}

function Meta({
  label,
  value,
  icon,
}: {
  label: string
  value: string
  icon?: ReactNode
}) {
  return (
    <div className="rounded-[1.25rem] bg-[#eef6ef] px-4 py-3">
      <p className="flex items-center gap-1 text-xs font-extrabold uppercase text-kw-green/60">
        {icon}
        {label}
      </p>
      <p className="text-xl font-black text-kw-green">{value}</p>
    </div>
  )
}
