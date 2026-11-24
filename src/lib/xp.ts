export const XP_PER_CORRECT = 10

export function awardCorrectXp(): number {
  return XP_PER_CORRECT
}

export function calcAccuracy(correctCount: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0
  return Math.round((correctCount / totalQuestions) * 100)
}
