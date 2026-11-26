import { useCallback, useMemo, useRef, useState } from 'react'
import { generatePracticeQuestions } from '../lib/generateQuestions'
import { calcAccuracy } from '../lib/xp'
import { validateKoreanAnswer } from '../lib/validateAnswer'
import { learningApi } from '../services/learningApi'
import { learningHistoryService } from '../services/learningHistoryService'
import { xpService } from '../services/xpService'
import type {
  FeedbackStatus,
  LessonAnswer,
  PracticeMode,
  QuestionCount,
  TypingQuestion,
  VocabularyItem,
} from '../types'

interface LessonState {
  sessionId: string | null
  mode: PracticeMode
  questions: TypingQuestion[]
  currentIndex: number
  answers: LessonAnswer[]
  xpEarned: number
  input: string
  feedback: FeedbackStatus
  attempts: number
  startedAt: string | null
  questionStartedAt: number | null
  completed: boolean
  lastValidationMessage: string | null
  mistakeVocabIds: string[]
  attemptLog: Array<{
    vocabulary_id: string
    submitted_answer: string
    correct_answer: string
    is_correct: boolean
    attempts: number
    time_taken_ms: number
    xp_awarded: number
  }>
}

const initialState: LessonState = {
  sessionId: null,
  mode: 'all',
  questions: [],
  currentIndex: 0,
  answers: [],
  xpEarned: 0,
  input: '',
  feedback: 'idle',
  attempts: 0,
  startedAt: null,
  questionStartedAt: null,
  completed: false,
  lastValidationMessage: null,
  mistakeVocabIds: [],
  attemptLog: [],
}

export function useLesson(vocab: VocabularyItem[], userId: string) {
  const [state, setState] = useState<LessonState>(initialState)
  const persistedSession = useRef<string | null>(null)

  const currentQuestion = state.questions[state.currentIndex] ?? null

  const startLesson = useCallback(
    (options: {
      mode: PracticeMode
      questionCount: QuestionCount
      selectedIds?: string[]
      folderId?: string
    }) => {
      const questions = generatePracticeQuestions({
        vocab,
        userId,
        mode: options.mode,
        questionCount: options.questionCount,
        selectedIds: options.selectedIds,
        folderId: options.folderId,
      })
      if (questions.length === 0) return 0

      const sessionId = crypto.randomUUID()
      persistedSession.current = null
      setState({
        sessionId,
        mode: options.mode,
        questions,
        currentIndex: 0,
        answers: [],
        xpEarned: 0,
        input: '',
        feedback: 'idle',
        attempts: 0,
        startedAt: new Date().toISOString(),
        questionStartedAt: Date.now(),
        completed: false,
        lastValidationMessage: null,
        mistakeVocabIds: [],
        attemptLog: [],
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
      lastValidationMessage: null,
      questionStartedAt: prev.questionStartedAt ?? Date.now(),
    }))
  }, [])

  const checkAnswer = useCallback(() => {
    setState((prev) => {
      const question = prev.questions[prev.currentIndex]
      if (!question || !prev.sessionId || prev.feedback === 'correct') return prev

      const attempts = prev.attempts + 1
      const validation = validateKoreanAnswer(prev.input, question.acceptedAnswers)
      const timeTakenMs = Math.max(
        0,
        Date.now() - (prev.questionStartedAt ?? Date.now()),
      )

      if (validation.isCorrect) {
        const xpAwarded = xpService.awardOnce({
          userId,
          sessionId: prev.sessionId,
          vocabId: question.vocabId,
        })

        const logEntry = {
          vocabulary_id: question.vocabId,
          submitted_answer: validation.normalizedInput,
          correct_answer: question.expectedKorean,
          is_correct: true,
          attempts,
          time_taken_ms: timeTakenMs,
          xp_awarded: xpAwarded,
        }

        // Best-effort live write; session save is authoritative.
        void learningApi
          .createAttempt({
            ...logEntry,
            learning_session_id: null,
          })
          .catch(() => undefined)

        learningHistoryService.recordAttempt({
          sessionId: prev.sessionId,
          userId,
          vocabId: question.vocabId,
          userAnswer: validation.normalizedInput,
          correctAnswer: question.expectedKorean,
          isCorrect: true,
          attempts,
          timeTakenMs,
          xpAwarded,
        })

        const answer: LessonAnswer = {
          vocabId: question.vocabId,
          userInput: validation.normalizedInput,
          correctAnswer: question.expectedKorean,
          isCorrect: true,
          attempts,
          xpAwarded,
          timeTakenMs,
        }

        return {
          ...prev,
          feedback: 'correct',
          attempts,
          xpEarned: prev.xpEarned + xpAwarded,
          answers: [...prev.answers, answer],
          lastValidationMessage: validation.feedback,
          attemptLog: [...prev.attemptLog, logEntry],
        }
      }

      const logEntry = {
        vocabulary_id: question.vocabId,
        submitted_answer: validation.normalizedInput,
        correct_answer: question.expectedKorean,
        is_correct: false,
        attempts,
        time_taken_ms: timeTakenMs,
        xp_awarded: 0,
      }

      void learningApi
        .createAttempt({
          ...logEntry,
          learning_session_id: null,
        })
        .catch(() => undefined)

      learningHistoryService.recordAttempt({
        sessionId: prev.sessionId,
        userId,
        vocabId: question.vocabId,
        userAnswer: validation.normalizedInput,
        correctAnswer: question.expectedKorean,
        isCorrect: false,
        attempts,
        timeTakenMs,
        xpAwarded: 0,
      })

      return {
        ...prev,
        feedback: 'incorrect',
        attempts,
        lastValidationMessage: validation.feedback,
        mistakeVocabIds: prev.mistakeVocabIds.includes(question.vocabId)
          ? prev.mistakeVocabIds
          : [...prev.mistakeVocabIds, question.vocabId],
        attemptLog: [...prev.attemptLog, logEntry],
      }
    })
  }, [userId])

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
          questionStartedAt: null,
        }
      }

      return {
        ...prev,
        currentIndex: nextIndex,
        input: '',
        feedback: 'idle',
        attempts: 0,
        questionStartedAt: Date.now(),
        lastValidationMessage: null,
      }
    })
  }, [])

  const persistCompletion = useCallback(async () => {
    if (!state.completed || !state.sessionId || !state.startedAt) return
    if (persistedSession.current === state.sessionId) return

    const correctCount = state.answers.filter((a) => a.isCorrect).length
    const incorrectCount = state.questions.length - correctCount
    const durationMs = Math.max(
      0,
      Date.now() - new Date(state.startedAt).getTime(),
    )

    try {
      await learningApi.createSession({
        id: state.sessionId,
        total_questions: state.questions.length,
        correct_answers: correctCount,
        incorrect_answers: incorrectCount,
        xp_earned: state.xpEarned,
        accuracy: calcAccuracy(correctCount, state.questions.length),
        duration: durationMs,
        mode: state.mode,
        attempts: state.attemptLog,
      })
      persistedSession.current = state.sessionId
    } catch {
      // Keep local history as fallback; allow retry later.
      learningHistoryService.saveSession({
        id: state.sessionId,
        userId,
        mode: state.mode,
        totalQuestions: state.questions.length,
        correctCount,
        incorrectCount,
        accuracy: calcAccuracy(correctCount, state.questions.length),
        xpEarned: state.xpEarned,
        durationMs,
        questionIds: state.questions.map((q) => q.vocabId),
        mistakeVocabIds: state.mistakeVocabIds,
        startedAt: state.startedAt,
        completedAt: new Date().toISOString(),
      })
    }
  }, [state, userId])

  const resetLesson = useCallback(() => {
    setState(initialState)
    persistedSession.current = null
  }, [])

  const stats = useMemo(() => {
    const total = state.questions.length
    const correctCount = state.answers.filter((a) => a.isCorrect).length
    const incorrectCount = Math.max(0, total - correctCount)
    return {
      totalQuestions: total,
      correctCount,
      incorrectCount,
      xpEarned: state.xpEarned,
      accuracy: calcAccuracy(correctCount, total),
      mistakeVocabIds: state.mistakeVocabIds,
      learnedVocabIds: state.answers.filter((a) => a.isCorrect).map((a) => a.vocabId),
      durationMs: state.startedAt
        ? Math.max(0, Date.now() - new Date(state.startedAt).getTime())
        : 0,
    }
  }, [state.answers, state.mistakeVocabIds, state.questions.length, state.startedAt, state.xpEarned])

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
    persistCompletion,
  }
}
