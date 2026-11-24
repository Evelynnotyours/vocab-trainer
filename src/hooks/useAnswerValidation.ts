import { useCallback } from 'react'
import { isAnswerCorrect } from '../lib/validateAnswer'

export function useAnswerValidation() {
  const validate = useCallback((input: string, acceptedAnswers: string[]) => {
    return isAnswerCorrect(input, acceptedAnswers)
  }, [])

  return { validate }
}
