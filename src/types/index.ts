export type SessionSize = 5 | 10 | 20

export interface VocabularyItem {
  id: string
  userId: string
  english: string
  myanmar: string
  korean: string
  romanization: string
  /** Optional alternate Hangul answers accepted as correct */
  acceptedAnswers?: string[]
  createdAt: string
  updatedAt: string
}

export interface LessonAnswer {
  vocabId: string
  userInput: string
  isCorrect: boolean
  attempts: number
  xpAwarded: number
}

export interface LessonSession {
  id: string
  userId: string
  size: SessionSize
  questionIds: string[]
  currentIndex: number
  answers: LessonAnswer[]
  xpEarned: number
  startedAt: string
  completedAt?: string
}

export interface TypingQuestion {
  vocabId: string
  promptEnglish: string
  promptMyanmar: string
  expectedKorean: string
  acceptedAnswers: string[]
}

export type FeedbackStatus = 'idle' | 'correct' | 'incorrect'

/** Top-level app navigation (shell). */
export type NavPage = 'dashboard' | 'flashcards'

/** Immersive lesson flow screens. */
export type LessonPhase = 'idle' | 'lesson' | 'complete'
