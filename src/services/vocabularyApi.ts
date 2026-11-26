import { DEFAULT_USER_ID } from '../data/mockVocabulary'
import type { VocabFormInput, VocabularyItem } from '../types'
import { apiFetch } from './apiClient'

export interface ApiVocabulary {
  id: string
  folder_id: string | null
  korean: string
  romanization: string
  english_meaning: string
  myanmar_meaning: string
  part_of_speech: string | null
  category: string
  difficulty: string
  example_sentence: string | null
  example_translation: string | null
  example_my: string | null
  notes: string | null
  accepted_answers: string[] | null
  ai_assisted: boolean
  is_confirmed: boolean
  created_at: string
  updated_at: string
}

export function mapApiVocabulary(row: ApiVocabulary): VocabularyItem {
  return {
    id: row.id,
    userId: DEFAULT_USER_ID,
    english: row.english_meaning,
    myanmar: row.myanmar_meaning,
    korean: row.korean,
    romanization: row.romanization,
    category: (row.category as VocabularyItem['category']) || 'Other',
    difficulty: (row.difficulty as VocabularyItem['difficulty']) || 'beginner',
    koreanConfirmed: row.is_confirmed && Boolean(row.korean.trim()),
    partOfSpeech: row.part_of_speech ?? undefined,
    exampleKo: row.example_sentence ?? undefined,
    exampleEn: row.example_translation ?? undefined,
    exampleMy: row.example_my ?? undefined,
    notes: row.notes ?? undefined,
    acceptedAnswers: row.accepted_answers ?? undefined,
    folderId: row.folder_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function toPayload(input: VocabFormInput) {
  const korean = (input.korean ?? '').trim()
  return {
    english_meaning: input.english.trim(),
    myanmar_meaning: (input.myanmar ?? '').trim(),
    korean,
    romanization: (input.romanization ?? '').trim(),
    part_of_speech: input.partOfSpeech ?? null,
    category: input.category,
    difficulty: input.difficulty,
    folder_id: input.folderId ?? null,
    example_sentence: input.exampleKo ?? null,
    example_translation: input.exampleEn ?? null,
    example_my: input.exampleMy ?? null,
    notes: input.notes ?? null,
    accepted_answers: input.acceptedAnswers
      ? input.acceptedAnswers
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : null,
    ai_assisted: false,
    is_confirmed: korean.length > 0,
  }
}

export const vocabularyApi = {
  async list(params?: {
    q?: string
    category?: string
    difficulty?: string
    confirmedOnly?: boolean
  }): Promise<VocabularyItem[]> {
    const search = new URLSearchParams()
    if (params?.q) search.set('q', params.q)
    if (params?.category) search.set('category', params.category)
    if (params?.difficulty) search.set('difficulty', params.difficulty)
    if (params?.confirmedOnly) search.set('confirmed_only', 'true')
    const qs = search.toString()
    const rows = await apiFetch<ApiVocabulary[]>(
      `/api/vocabulary${qs ? `?${qs}` : ''}`,
    )
    return rows.map(mapApiVocabulary)
  },

  async create(input: VocabFormInput): Promise<VocabularyItem> {
    const row = await apiFetch<ApiVocabulary>('/api/vocabulary', {
      method: 'POST',
      body: JSON.stringify(toPayload(input)),
    })
    return mapApiVocabulary(row)
  },

  async update(id: string, input: VocabFormInput): Promise<VocabularyItem> {
    const row = await apiFetch<ApiVocabulary>(`/api/vocabulary/${id}`, {
      method: 'PUT',
      body: JSON.stringify(toPayload(input)),
    })
    return mapApiVocabulary(row)
  },

  async remove(id: string): Promise<void> {
    await apiFetch<void>(`/api/vocabulary/${id}`, { method: 'DELETE' })
  },

  async importItems(items: VocabFormInput[]): Promise<{
    imported: number
    skipped: number
    total: number
  }> {
    return apiFetch('/api/vocabulary/import', {
      method: 'POST',
      body: JSON.stringify({
        source: 'localStorage',
        items: items.map(toPayload),
      }),
    })
  },
}
