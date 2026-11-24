import type { SessionSize, TypingQuestion, VocabularyItem } from '../types'

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function unique(values: string[]): string[] {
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

export function generateQuestions(
  vocab: VocabularyItem[],
  size: SessionSize,
  userId: string,
): TypingQuestion[] {
  const pool = vocab.filter((v) => v.userId === userId)
  const count = Math.min(size, pool.length)
  const shuffled = shuffle(pool).slice(0, count)

  return shuffled.map((v) => ({
    vocabId: v.id,
    promptEnglish: v.english,
    promptMyanmar: v.myanmar,
    expectedKorean: v.korean,
    acceptedAnswers: unique([v.korean, ...(v.acceptedAnswers ?? [])]),
  }))
}

export function maxAvailableSessionSize(
  vocab: VocabularyItem[],
  userId: string,
): number {
  return vocab.filter((v) => v.userId === userId).length
}
