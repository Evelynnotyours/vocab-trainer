import { DEFAULT_USER_ID } from '../data/mockVocabulary'
import type { PracticeResult } from '../types'

const STORAGE_KEY = 'kword.practiceResults.v2'

export const practiceResultsService = {
  load(userId: string = DEFAULT_USER_ID): PracticeResult[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) {
        // migrate v1 if present
        const legacy = localStorage.getItem('kword.practiceResults.v1')
        if (!legacy) return []
        const parsed = JSON.parse(legacy) as PracticeResult[]
        return Array.isArray(parsed)
          ? parsed.filter((r) => r.userId === userId)
          : []
      }
      const parsed = JSON.parse(raw) as PracticeResult[]
      if (!Array.isArray(parsed)) return []
      return parsed.filter((r) => r.userId === userId)
    } catch {
      return []
    }
  },

  save(result: Omit<PracticeResult, 'id' | 'completedAt'>): PracticeResult {
    const all = this.loadAll()
    if (result.sessionId && all.some((r) => r.sessionId === result.sessionId)) {
      return all.find((r) => r.sessionId === result.sessionId)!
    }

    const entry: PracticeResult = {
      ...result,
      id: crypto.randomUUID(),
      completedAt: new Date().toISOString(),
    }
    all.unshift(entry)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 100)))
    return entry
  },

  loadAll(): PracticeResult[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw) as PracticeResult[]
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  },
}
