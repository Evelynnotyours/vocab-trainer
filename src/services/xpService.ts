import { DEFAULT_USER_ID } from '../data/mockVocabulary'
import { XP_PER_CORRECT } from '../lib/xp'
import type { XpLedgerEntry } from '../types'

const LEDGER_KEY = 'kword.xpLedger.v1'
const TOTAL_KEY = 'kword.xpTotal.v1'

function readLedger(): XpLedgerEntry[] {
  try {
    const raw = localStorage.getItem(LEDGER_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as XpLedgerEntry[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLedger(entries: XpLedgerEntry[]): void {
  localStorage.setItem(LEDGER_KEY, JSON.stringify(entries.slice(0, 2000)))
}

function xpKey(sessionId: string, vocabId: string): string {
  return `${sessionId}::${vocabId}`
}

export const xpService = {
  getTotal(userId: string = DEFAULT_USER_ID): number {
    try {
      const raw = localStorage.getItem(`${TOTAL_KEY}.${userId}`)
      const n = raw ? Number(raw) : 0
      return Number.isFinite(n) ? n : 0
    } catch {
      return 0
    }
  },

  /**
   * Awards XP once per (sessionId, vocabId).
   * Returns 0 if already awarded (refresh / double Continue safe).
   */
  awardOnce(params: {
    userId?: string
    sessionId: string
    vocabId: string
    amount?: number
  }): number {
    const userId = params.userId ?? DEFAULT_USER_ID
    const amount = params.amount ?? XP_PER_CORRECT
    const key = xpKey(params.sessionId, params.vocabId)
    const ledger = readLedger()

    if (ledger.some((e) => e.key === key)) {
      return 0
    }

    const entry: XpLedgerEntry = {
      id: crypto.randomUUID(),
      userId,
      sessionId: params.sessionId,
      vocabId: params.vocabId,
      amount,
      awardedAt: new Date().toISOString(),
      key,
    }
    ledger.unshift(entry)
    writeLedger(ledger)

    const next = this.getTotal(userId) + amount
    localStorage.setItem(`${TOTAL_KEY}.${userId}`, String(next))
    return amount
  },
}
