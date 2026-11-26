export type SessionSize = 5 | 10 | 20

export type {
  AnswerValidationResult,
  AttemptRecord,
  LessonAnswerRecord,
  PracticeMode,
  PracticeSetup,
  QuestionCount,
  SessionRecord,
  TypingQuestion,
  WordMasteryStatus,
  WordProgress,
  XpLedgerEntry,
} from './learning'

export type VocabCategory =
  | 'Greetings'
  | 'Emotions'
  | 'Daily Life'
  | 'School'
  | 'Food'
  | 'People'
  | 'Other'

export type VocabDifficulty = 'beginner' | 'intermediate' | 'advanced'

export type VocabSort = 'recent' | 'alpha-en' | 'alpha-ko'

export type VocabViewMode = 'grid' | 'list'

export interface VocabularyItem {
  id: string
  userId: string
  english: string
  myanmar: string
  korean: string
  romanization: string
  category: VocabCategory
  difficulty: VocabDifficulty
  /** True only when Korean was confirmed by the user — never silent AI fills. */
  koreanConfirmed: boolean
  partOfSpeech?: string
  exampleKo?: string
  exampleEn?: string
  exampleMy?: string
  notes?: string
  /** Optional alternate Hangul answers accepted as correct */
  acceptedAnswers?: string[]
  folderId?: string | null
  createdAt: string
  updatedAt: string
}

export interface VocabFormInput {
  english: string
  myanmar?: string
  korean?: string
  romanization?: string
  category: VocabCategory
  difficulty: VocabDifficulty
  partOfSpeech?: string
  exampleKo?: string
  exampleEn?: string
  exampleMy?: string
  notes?: string
  acceptedAnswers?: string
  folderId?: string | null
}

/** Active folder filter on My Vocabulary. */
export type FolderFilter = 'all' | 'unfiled' | string

/** HTML5 drag payload for moving a word into a folder. */
export const VOCAB_DRAG_MIME = 'application/x-kword-vocab-id'

export function vocabularyToFormInput(item: VocabularyItem): VocabFormInput {
  return {
    english: item.english,
    myanmar: item.myanmar,
    korean: item.korean,
    romanization: item.romanization,
    category: item.category,
    difficulty: item.difficulty,
    partOfSpeech: item.partOfSpeech,
    exampleKo: item.exampleKo,
    exampleEn: item.exampleEn,
    exampleMy: item.exampleMy,
    notes: item.notes,
    acceptedAnswers: item.acceptedAnswers?.join(', '),
    folderId: item.folderId ?? null,
  }
}

export interface LessonAnswer {
  vocabId: string
  userInput: string
  correctAnswer: string
  isCorrect: boolean
  attempts: number
  xpAwarded: number
  timeTakenMs: number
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

export interface PracticeResult {
  id: string
  userId: string
  sessionId?: string
  sessionSize: number
  totalQuestions: number
  correctCount: number
  incorrectCount?: number
  xpEarned: number
  accuracy: number
  durationMs?: number
  questionIds: string[]
  mistakeVocabIds?: string[]
  completedAt: string
}

export type FeedbackStatus = 'idle' | 'correct' | 'incorrect'

/** Top-level app navigation (shell). */
export type NavPage = 'dashboard' | 'vocabulary' | 'flashcards' | 'review'

/** Immersive lesson flow screens. */
export type LessonPhase = 'idle' | 'lesson' | 'complete'

export const VOCAB_CATEGORIES: VocabCategory[] = [
  'Greetings',
  'Emotions',
  'Daily Life',
  'School',
  'Food',
  'People',
  'Other',
]

export const VOCAB_DIFFICULTIES: VocabDifficulty[] = [
  'beginner',
  'intermediate',
  'advanced',
]

