import { DEFAULT_USER_ID } from '../data/mockVocabulary'
import type {
  AttemptRecord,
  VocabularyItem,
  WordMasteryStatus,
  WordProgress,
} from '../types'
import { learningHistoryService } from './learningHistoryService'

function classify(correct: number, incorrect: number, consecutiveCorrect: number): WordMasteryStatus {
  const total = correct + incorrect
  if (total === 0) return 'new'
  if (incorrect >= 2 && incorrect >= correct) return 'difficult'
  if (consecutiveCorrect >= 3 && correct >= 3) return 'mastered'
  if (total > 0) return 'learning'
  return 'new'
}

export const reviewProgressService = {
  buildProgress(
    vocab: VocabularyItem[],
    userId: string = DEFAULT_USER_ID,
  ): WordProgress[] {
    const attempts = learningHistoryService.listAttempts(userId)
    const byVocab = new Map<string, AttemptRecord[]>()

    for (const a of attempts) {
      const list = byVocab.get(a.vocabId) ?? []
      list.push(a)
      byVocab.set(a.vocabId, list)
    }

    return vocab
      .filter((v) => v.userId === userId && v.koreanConfirmed && v.korean.trim())
      .map((v) => {
        const list = (byVocab.get(v.id) ?? []).slice().sort((a, b) =>
          a.practicedAt.localeCompare(b.practicedAt),
        )
        let correctCount = 0
        let incorrectCount = 0
        let consecutiveCorrect = 0

        for (const a of list) {
          if (a.isCorrect) {
            correctCount += 1
            consecutiveCorrect += 1
          } else {
            incorrectCount += 1
            consecutiveCorrect = 0
          }
        }

        return {
          vocabId: v.id,
          status: classify(correctCount, incorrectCount, consecutiveCorrect),
          correctCount,
          incorrectCount,
          totalAttempts: list.length,
          lastPracticedAt: list.at(-1)?.practicedAt,
          consecutiveCorrect,
        }
      })
  },

  groupByStatus(progress: WordProgress[]): Record<WordMasteryStatus, string[]> {
    const groups: Record<WordMasteryStatus, string[]> = {
      new: [],
      learning: [],
      difficult: [],
      mastered: [],
    }
    for (const p of progress) {
      groups[p.status].push(p.vocabId)
    }
    return groups
  },

  /** Simple spaced priority: difficult → learning → new → mastered */
  prioritizedIds(progress: WordProgress[]): string[] {
    const order: WordMasteryStatus[] = ['difficult', 'learning', 'new', 'mastered']
    const groups = this.groupByStatus(progress)
    return order.flatMap((status) => groups[status])
  },
}
