import { DEFAULT_USER_ID, MOCK_VOCABULARY } from '../data/mockVocabulary'
import type {
  VocabFormInput,
  VocabSort,
  VocabularyItem,
} from '../types'

const STORAGE_KEY = 'kword.vocabulary.v3'
const SEEDED_KEY = 'kword.vocabulary.seeded.v3'

function parseAccepted(raw?: string): string[] | undefined {
  const list = raw
    ?.split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return list?.length ? list : undefined
}

function normalizeItem(raw: Partial<VocabularyItem> & { english: string }): VocabularyItem {
  const korean = (raw.korean ?? '').trim()
  const koreanConfirmed =
    typeof raw.koreanConfirmed === 'boolean'
      ? raw.koreanConfirmed
      : korean.length > 0

  return {
    id: raw.id ?? crypto.randomUUID(),
    userId: raw.userId ?? DEFAULT_USER_ID,
    english: raw.english.trim(),
    myanmar: (raw.myanmar ?? '').trim(),
    korean,
    romanization: (raw.romanization ?? '').trim(),
    category: raw.category ?? 'Other',
    difficulty: raw.difficulty ?? 'beginner',
    koreanConfirmed: koreanConfirmed && korean.length > 0,
    partOfSpeech: raw.partOfSpeech,
    exampleKo: raw.exampleKo,
    exampleEn: raw.exampleEn,
    exampleMy: raw.exampleMy,
    notes: raw.notes,
    acceptedAnswers: raw.acceptedAnswers,
    folderId: raw.folderId ?? null,
    createdAt: raw.createdAt ?? new Date().toISOString(),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
  }
}

function fromForm(
  input: VocabFormInput,
  base?: Partial<VocabularyItem>,
): Omit<VocabularyItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'> &
  Partial<Pick<VocabularyItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>> {
  const korean = (input.korean ?? '').trim()
  return {
    ...base,
    english: input.english.trim(),
    myanmar: (input.myanmar ?? '').trim(),
    korean,
    romanization: (input.romanization ?? '').trim(),
    category: input.category,
    difficulty: input.difficulty,
    koreanConfirmed: korean.length > 0,
    partOfSpeech: input.partOfSpeech,
    exampleKo: input.exampleKo,
    exampleEn: input.exampleEn,
    exampleMy: input.exampleMy,
    notes: input.notes,
    acceptedAnswers: parseAccepted(input.acceptedAnswers),
    folderId: input.folderId ?? base?.folderId ?? null,
  }
}

export const vocabularyService = {
  load(userId: string = DEFAULT_USER_ID): VocabularyItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as VocabularyItem[]
        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => normalizeItem(item))
            .filter((item) => item.userId === userId)
        }
      }

      // Migrate older key once if present
      const legacy = localStorage.getItem('kword.vocabulary.v2')
      if (legacy) {
        const parsed = JSON.parse(legacy) as VocabularyItem[]
        if (Array.isArray(parsed)) {
          const migrated = parsed.map((item) => normalizeItem(item))
          this.save(migrated)
          localStorage.setItem(SEEDED_KEY, '1')
          return migrated.filter((item) => item.userId === userId)
        }
      }
    } catch {
      // fall through to seed
    }

    if (localStorage.getItem(SEEDED_KEY) === '1') {
      return []
    }

    const seeded = MOCK_VOCABULARY.map((item) => normalizeItem(item))
    this.save(seeded)
    localStorage.setItem(SEEDED_KEY, '1')
    return seeded.filter((item) => item.userId === userId)
  },

  save(items: VocabularyItem[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  },

  create(input: VocabFormInput, userId: string = DEFAULT_USER_ID): VocabularyItem {
    const now = new Date().toISOString()
    const item = normalizeItem({
      ...fromForm(input),
      id: crypto.randomUUID(),
      userId,
      createdAt: now,
      updatedAt: now,
    })

    const all = this.loadAll()
    all.unshift(item)
    this.save(all)
    return item
  },

  update(
    id: string,
    input: VocabFormInput,
    userId: string = DEFAULT_USER_ID,
  ): VocabularyItem | null {
    const all = this.loadAll()
    const index = all.findIndex((item) => item.id === id && item.userId === userId)
    if (index < 0) return null

    const updated = normalizeItem({
      ...fromForm(input, all[index]),
      id: all[index].id,
      userId: all[index].userId,
      createdAt: all[index].createdAt,
      updatedAt: new Date().toISOString(),
    })

    all[index] = updated
    this.save(all)
    return updated
  },

  remove(id: string, userId: string = DEFAULT_USER_ID): boolean {
    const all = this.loadAll()
    const next = all.filter((item) => !(item.id === id && item.userId === userId))
    if (next.length === all.length) return false
    this.save(next)
    return true
  },

  loadAll(): VocabularyItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw) as VocabularyItem[]
      return Array.isArray(parsed) ? parsed.map((item) => normalizeItem(item)) : []
    } catch {
      return []
    }
  },

  getPracticeable(userId: string = DEFAULT_USER_ID): VocabularyItem[] {
    return this.load(userId).filter(
      (item) => item.koreanConfirmed && item.korean.trim().length > 0,
    )
  },

  filterAndSort(
    items: VocabularyItem[],
    options: {
      query?: string
      category?: string
      difficulty?: string
      folder?: string
      sort?: VocabSort
    },
  ): VocabularyItem[] {
    const q = options.query?.trim().toLowerCase() ?? ''
    let result = items.filter((item) => {
      if (options.category && options.category !== 'all' && item.category !== options.category) {
        return false
      }
      if (
        options.difficulty &&
        options.difficulty !== 'all' &&
        item.difficulty !== options.difficulty
      ) {
        return false
      }
      if (options.folder === 'unfiled') {
        if (item.folderId) return false
      } else if (options.folder && options.folder !== 'all') {
        if (item.folderId !== options.folder) return false
      }
      if (!q) return true
      return (
        item.english.toLowerCase().includes(q) ||
        item.korean.toLowerCase().includes(q) ||
        item.myanmar.toLowerCase().includes(q) ||
        item.romanization.toLowerCase().includes(q)
      )
    })

    const sort = options.sort ?? 'recent'
    result = [...result].sort((a, b) => {
      if (sort === 'alpha-en') return a.english.localeCompare(b.english)
      if (sort === 'alpha-ko') return a.korean.localeCompare(b.korean, 'ko')
      return b.createdAt.localeCompare(a.createdAt)
    })

    return result
  },
}
