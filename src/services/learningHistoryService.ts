import { DEFAULT_USER_ID } from '../data/mockVocabulary'
import type { AttemptRecord, SessionRecord } from '../types'

const ATTEMPTS_KEY = 'kword.learningAttempts.v1'
const SESSIONS_KEY = 'kword.learningSessions.v1'

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw) as T[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write<T>(key: string, value: T[]): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export const learningHistoryService = {
  listAttempts(userId: string = DEFAULT_USER_ID): AttemptRecord[] {
    return read<AttemptRecord>(ATTEMPTS_KEY).filter((a) => a.userId === userId)
  },

  recordAttempt(
    attempt: Omit<AttemptRecord, 'id' | 'practicedAt'>,
  ): AttemptRecord {
    const entry: AttemptRecord = {
      ...attempt,
      id: crypto.randomUUID(),
      practicedAt: new Date().toISOString(),
    }
    const all = read<AttemptRecord>(ATTEMPTS_KEY)
    all.unshift(entry)
    write(ATTEMPTS_KEY, all.slice(0, 2000))
    return entry
  },

  listSessions(userId: string = DEFAULT_USER_ID): SessionRecord[] {
    return read<SessionRecord>(SESSIONS_KEY).filter((s) => s.userId === userId)
  },

  saveSession(session: SessionRecord): SessionRecord {
    const all = read<SessionRecord>(SESSIONS_KEY)
    if (all.some((s) => s.id === session.id)) {
      return session
    }
    all.unshift(session)
    write(SESSIONS_KEY, all.slice(0, 100))
    return session
  },

  getMistakeVocabIds(userId: string = DEFAULT_USER_ID): string[] {
    const attempts = this.listAttempts(userId)
    const wrong = new Set<string>()
    for (const a of attempts) {
      if (!a.isCorrect) wrong.add(a.vocabId)
    }
    return [...wrong]
  },

  clearVocabHistory(vocabId: string): void {
    write(
      ATTEMPTS_KEY,
      read<AttemptRecord>(ATTEMPTS_KEY).filter((a) => a.vocabId !== vocabId),
    )
  },
}
