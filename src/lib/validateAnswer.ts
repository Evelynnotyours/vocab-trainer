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
  const normalized = normalizeHangul(input)
  if (!normalized) return false

  return acceptedAnswers.some(
    (answer) => normalizeHangul(answer) === normalized,
  )
}
