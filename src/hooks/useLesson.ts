import { useCallback, useMemo, useState } from 'react'
import { generateQuestions } from '../lib/generateQuestions'
import { awardCorrectXp, calcAccuracy } from '../lib/xp'
import { isAnswerCorrect } from '../lib/validateAnswer'
import type {
  FeedbackStatus,
  LessonAnswer,
  SessionSize,
  TypingQuestion,
  VocabularyItem,
} from '../types'

interface LessonState {
  questions: TypingQuestion[]
  currentIndex: number
  answers: LessonAnswer[]
  xpEarned: number
  input: string
  feedback: FeedbackStatus
  attempts: number
  startedAt: string | null
  completed: boolean
}

const initialState: LessonState = {
  questions: [],
  currentIndex: 0,
  answers: [],
  xpEarned: 0,
  input: '',
  feedback: 'idle',
  attempts: 0,
  startedAt: null,
  completed: false,
}

export function useLesson(vocab: VocabularyItem[], userId: string) {
  const [state, setState] = useState<LessonState>(initialState)

  const currentQuestion = state.questions[state.currentIndex] ?? null

  const startLesson = useCallback(
    (size: SessionSize) => {
      const questions = generateQuestions(vocab, size, userId)
      setState({
        questions,
        currentIndex: 0,
        answers: [],
        xpEarned: 0,
        input: '',
        feedback: 'idle',
        attempts: 0,
        startedAt: new Date().toISOString(),
        completed: false,
      })
      return questions.length
    },
    [vocab, userId],
  )

  const setInput = useCallback((value: string) => {
    setState((prev) => ({ ...prev, input: value }))
  }, [])

  const retry = useCallback(() => {
    setState((prev) => ({
      ...prev,
      input: '',
      feedback: 'idle',
    }))
  }, [])

  const checkAnswer = useCallback(() => {
    setState((prev) => {
      const question = prev.questions[prev.currentIndex]
      if (!question || prev.feedback === 'correct') return prev

      const attempts = prev.attempts + 1
      const correct = isAnswerCorrect(prev.input, question.acceptedAnswers)

      if (correct) {
        const xp = awardCorrectXp()
        const answer: LessonAnswer = {
          vocabId: question.vocabId,
          userInput: prev.input,
          isCorrect: true,
          attempts,
          xpAwarded: xp,
        }
        return {
          ...prev,
          feedback: 'correct',
          attempts,
          xpEarned: prev.xpEarned + xp,
          answers: [...prev.answers, answer],
        }
      }

      return {
        ...prev,
        feedback: 'incorrect',
        attempts,
      }
    })
  }, [])

  const continueLesson = useCallback(() => {
    setState((prev) => {
      if (prev.feedback !== 'correct') return prev

      const nextIndex = prev.currentIndex + 1
      if (nextIndex >= prev.questions.length) {
        return {
          ...prev,
          completed: true,
          input: '',
          feedback: 'idle',
          attempts: 0,
        }
      }

      return {
        ...prev,
        currentIndex: nextIndex,
        input: '',
        feedback: 'idle',
        attempts: 0,
      }
    })
  }, [])

  const resetLesson = useCallback(() => {
    setState(initialState)
  }, [])

  const stats = useMemo(() => {
    const total = state.questions.length
    const correctCount = state.answers.filter((a) => a.isCorrect).length
    return {
      totalQuestions: total,
      correctCount,
      xpEarned: state.xpEarned,
      accuracy: calcAccuracy(correctCount, total),
    }
  }, [state.answers, state.questions.length, state.xpEarned])

  return {
    ...state,
    currentQuestion,
    stats,
    startLesson,
    setInput,
    retry,
    checkAnswer,
    continueLesson,
    resetLesson,
  }
}
