import type { VocabFormInput, VocabularyItem } from '../types'

const VOCAB_KEYS = ['kword.vocabulary.v3', 'kword.vocabulary.v2', 'kword.vocabulary.v1']
const MIGRATION_FLAG = 'kword.postgres.migration.completed.v1'

export function hasCompletedMigration(): boolean {
  return localStorage.getItem(MIGRATION_FLAG) === '1'
}

export function markMigrationCompleted(): void {
  localStorage.setItem(MIGRATION_FLAG, '1')
}

export function readLocalVocabulary(): VocabularyItem[] {
  for (const key of VOCAB_KEYS) {
    try {
      const raw = localStorage.getItem(key)
      if (!raw) continue
      const parsed = JSON.parse(raw) as VocabularyItem[]
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch {
      // try next key
    }
  }
  return []
}

export function toImportPayload(items: VocabularyItem[]): VocabFormInput[] {
  return items.map((item) => ({
    english: item.english,
    myanmar: item.myanmar,
    korean: item.korean,
    romanization: item.romanization,
    category: item.category,
    difficulty: item.difficulty,
    partOfSpeech: item.partOfSpeech,
    exampleKo: item.exampleKo,
    exampleEn: item.exampleEn,
    exampleMy: item.exampleMy,
    notes: item.notes,
    acceptedAnswers: item.acceptedAnswers?.join(', '),
  }))
}

export function shouldOfferMigration(): boolean {
  if (hasCompletedMigration()) return false
  return readLocalVocabulary().length > 0
}
