import type { AnswerValidationResult } from '../types'

/** Normalize Hangul strings for exact comparison (NFC + trim). */
export function normalizeHangul(value: string): string {
  return value.trim().normalize('NFC')
}

/**
 * Exact-match validation only.
 * Never treats substring containment as correct.
 */
export function isAnswerCorrect(
  input: string,
  acceptedAnswers: string[],
): boolean {
  return validateKoreanAnswer(input, acceptedAnswers).isCorrect
}

export function validateKoreanAnswer(
  input: string,
  acceptedAnswers: string[],
): AnswerValidationResult {
  const normalizedInput = normalizeHangul(input)

  if (!normalizedInput) {
    return {
      isCorrect: false,
      normalizedInput,
      feedback: 'Type a Korean answer before checking.',
    }
  }

  for (const answer of acceptedAnswers) {
    const normalizedAnswer = normalizeHangul(answer)
    if (!normalizedAnswer) continue
    if (normalizedInput === normalizedAnswer) {
      return {
        isCorrect: true,
        normalizedInput,
        matchedAnswer: answer.trim(),
        feedback: 'Excellent! Exact Hangul match.',
      }
    }
  }

  return {
    isCorrect: false,
    normalizedInput,
    feedback: 'Not quite — check the Hangul spelling and try again.',
  }
}
