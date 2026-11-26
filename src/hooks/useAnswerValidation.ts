import { useCallback } from 'react'
import { validateKoreanAnswer } from '../lib/validateAnswer'

export function useAnswerValidation() {
  const validate = useCallback((input: string, acceptedAnswers: string[]) => {
    return validateKoreanAnswer(input, acceptedAnswers)
  }, [])

  return { validate }
}
