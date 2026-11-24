import { useMemo } from 'react'
import { DEFAULT_USER_ID, MOCK_VOCABULARY } from '../data/mockVocabulary'

/** Mock vocabulary only — no backend / AI / localStorage persistence. */
export function useVocab(userId: string = DEFAULT_USER_ID) {
  const items = useMemo(
    () => MOCK_VOCABULARY.filter((item) => item.userId === userId),
    [userId],
  )

  return {
    items,
    userId,
  }
}
