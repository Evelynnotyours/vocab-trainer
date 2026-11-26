import type {
  PracticeMode,
  QuestionCount,
  TypingQuestion,
  VocabularyItem,
  WordProgress,
} from '../types'
import { reviewProgressService } from './reviewProgressService'
import { learningHistoryService } from './learningHistoryService'

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function uniqueAnswers(values: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const value of values) {
    const key = value.trim().normalize('NFC')
    if (!key || seen.has(key)) continue
    seen.add(key)
    result.push(value.trim())
  }
  return result
}

export function getEligibleVocabulary(
  vocab: VocabularyItem[],
  userId: string,
): VocabularyItem[] {
  return vocab.filter(
    (v) =>
      v.userId === userId &&
      v.koreanConfirmed &&
      v.korean.trim().length > 0,
  )
}

export function resolvePracticePool(options: {
  vocab: VocabularyItem[]
  userId: string
  mode: PracticeMode
  selectedIds?: string[]
  folderId?: string
  progress?: WordProgress[]
}): VocabularyItem[] {
  const eligible = getEligibleVocabulary(options.vocab, options.userId)
  const progress =
    options.progress ??
    reviewProgressService.buildProgress(eligible, options.userId)
  const groups = reviewProgressService.groupByStatus(progress)

  switch (options.mode) {
    case 'selected': {
      const selected = new Set(options.selectedIds ?? [])
      return eligible.filter((v) => selected.has(v.id))
    }
    case 'folder': {
      if (!options.folderId) return []
      return eligible.filter((v) => v.folderId === options.folderId)
    }
    case 'difficult':
      return eligible.filter((v) => groups.difficult.includes(v.id))
    case 'mistakes': {
      const mistakes = new Set(learningHistoryService.getMistakeVocabIds(options.userId))
      return eligible.filter((v) => mistakes.has(v.id))
    }
    case 'all':
    default:
      return eligible
  }
}

export function resolveQuestionCount(
  count: QuestionCount,
  poolSize: number,
): number {
  if (count === 'all') return poolSize
  return Math.min(count, poolSize)
}

export function estimateSessionMinutes(questionCount: number): number {
  // ~20–25 seconds average per typing question
  return Math.max(1, Math.round((questionCount * 22) / 60))
}

export function generatePracticeQuestions(options: {
  vocab: VocabularyItem[]
  userId: string
  mode: PracticeMode
  questionCount: QuestionCount
  selectedIds?: string[]
  folderId?: string
}): TypingQuestion[] {
  const pool = resolvePracticePool(options)
  const size = resolveQuestionCount(options.questionCount, pool.length)
  if (size <= 0) return []

  // Unique pool, randomized; for "all" mode lightly prefer difficult words first.
  let ordered = shuffle(pool)
  if (options.mode === 'all' || options.mode === 'difficult') {
    const progress = reviewProgressService.buildProgress(pool, options.userId)
    const difficult = new Set(
      progress.filter((p) => p.status === 'difficult').map((p) => p.vocabId),
    )
    ordered = [
      ...shuffle(pool.filter((v) => difficult.has(v.id))),
      ...shuffle(pool.filter((v) => !difficult.has(v.id))),
    ]
  }

  return ordered.slice(0, size).map((v) => ({
    vocabId: v.id,
    promptEnglish: v.english,
    promptMyanmar: v.myanmar || '—',
    expectedKorean: v.korean,
    acceptedAnswers: uniqueAnswers([v.korean, ...(v.acceptedAnswers ?? [])]),
    category: v.category,
    hint: v.category,
  }))
}

/** @deprecated Prefer generatePracticeQuestions */
export function generateQuestions(
  vocab: VocabularyItem[],
  size: 5 | 10 | 20,
  userId: string,
  selectedIds?: string[],
): TypingQuestion[] {
  return generatePracticeQuestions({
    vocab,
    userId,
    mode: selectedIds?.length ? 'selected' : 'all',
    questionCount: size,
    selectedIds,
  })
}

export function getPracticeableVocab(
  vocab: VocabularyItem[],
  userId: string,
): VocabularyItem[] {
  return getEligibleVocabulary(vocab, userId)
}
