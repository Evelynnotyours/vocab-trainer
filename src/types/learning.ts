import type { SessionSize, VocabCategory } from './index'

export type PracticeMode =
  | 'all'
  | 'selected'
  | 'difficult'
  | 'mistakes'
  | 'folder'

export type QuestionCount = SessionSize | 'all'

export type WordMasteryStatus = 'new' | 'learning' | 'difficult' | 'mastered'

export interface PracticeSetup {
  mode: PracticeMode
  questionCount: QuestionCount
  selectedIds: string[]
  folderId?: string
}

export interface AttemptRecord {
  id: string
  sessionId: string
  userId: string
  vocabId: string
  userAnswer: string
  correctAnswer: string
  isCorrect: boolean
  attempts: number
  timeTakenMs: number
  xpAwarded: number
  practicedAt: string
}

export interface SessionRecord {
  id: string
  userId: string
  mode: PracticeMode
  totalQuestions: number
  correctCount: number
  incorrectCount: number
  accuracy: number
  xpEarned: number
  durationMs: number
  questionIds: string[]
  mistakeVocabIds: string[]
  startedAt: string
  completedAt: string
}

export interface XpLedgerEntry {
  id: string
  userId: string
  sessionId: string
  vocabId: string
  amount: number
  awardedAt: string
  /** Dedup key: sessionId + vocabId */
  key: string
}

export interface WordProgress {
  vocabId: string
  status: WordMasteryStatus
  correctCount: number
  incorrectCount: number
  totalAttempts: number
  lastPracticedAt?: string
  consecutiveCorrect: number
}

export interface TypingQuestion {
  vocabId: string
  promptEnglish: string
  promptMyanmar: string
  expectedKorean: string
  acceptedAnswers: string[]
  category?: VocabCategory
  hint?: string
}

export interface LessonAnswerRecord {
  vocabId: string
  userInput: string
  correctAnswer: string
  isCorrect: boolean
  attempts: number
  xpAwarded: number
  timeTakenMs: number
}

export interface AnswerValidationResult {
  isCorrect: boolean
  normalizedInput: string
  matchedAnswer?: string
  feedback: string
}
