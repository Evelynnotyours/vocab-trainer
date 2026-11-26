import type { AttemptRecord, SessionRecord, WordMasteryStatus } from '../types'
import { apiFetch } from './apiClient'

export interface ApiSession {
  id: string
  total_questions: number
  correct_answers: number
  incorrect_answers: number
  xp_earned: number
  accuracy: number
  duration: number
  mode: string | null
  created_at: string
}

export interface ApiAttempt {
  id: string
  vocabulary_id: string
  learning_session_id: string | null
  submitted_answer: string
  correct_answer: string
  is_correct: boolean
  attempts: number
  time_taken_ms: number
  xp_awarded: number
  created_at: string
}

export interface ApiReviewItem {
  vocabulary_id: string
  korean: string
  english_meaning: string
  myanmar_meaning: string
  status: WordMasteryStatus
  correct_count: number
  incorrect_count: number
  difficulty_score: number
  next_review_at: string | null
  last_reviewed_at: string | null
}

export interface ApiProgress {
  total_xp: number
  current_streak: number
  longest_streak: number
  total_words_learned: number
  last_practice_date: string | null
}

export interface ApiStatistics extends ApiProgress {
  total_vocabulary: number
  confirmed_vocabulary: number
  total_sessions: number
  total_attempts: number
  accuracy_overall: number
}

export const learningApi = {
  createSession(payload: {
    id?: string
    total_questions: number
    correct_answers: number
    incorrect_answers: number
    xp_earned: number
    accuracy: number
    duration: number
    mode?: string
    attempts: Array<{
      vocabulary_id: string
      submitted_answer: string
      correct_answer: string
      is_correct: boolean
      attempts: number
      time_taken_ms: number
      xp_awarded: number
    }>
  }): Promise<ApiSession> {
    return apiFetch('/api/learning/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  createAttempt(payload: {
    vocabulary_id: string
    learning_session_id?: string | null
    submitted_answer: string
    correct_answer: string
    is_correct: boolean
    attempts: number
    time_taken_ms: number
    xp_awarded: number
  }): Promise<ApiAttempt> {
    return apiFetch('/api/learning/attempts', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  history(): Promise<ApiSession[]> {
    return apiFetch('/api/learning/history')
  },

  review(): Promise<ApiReviewItem[]> {
    return apiFetch('/api/learning/review')
  },

  progress(): Promise<ApiProgress> {
    return apiFetch('/api/progress')
  },

  statistics(): Promise<ApiStatistics> {
    return apiFetch('/api/progress/statistics')
  },
}

export function mapSession(row: ApiSession): SessionRecord {
  return {
    id: row.id,
    userId: 'local-user',
    mode: (row.mode as SessionRecord['mode']) || 'all',
    totalQuestions: row.total_questions,
    correctCount: row.correct_answers,
    incorrectCount: row.incorrect_answers,
    accuracy: row.accuracy,
    xpEarned: row.xp_earned,
    durationMs: row.duration,
    questionIds: [],
    mistakeVocabIds: [],
    startedAt: row.created_at,
    completedAt: row.created_at,
  }
}

export function mapAttempt(row: ApiAttempt): AttemptRecord {
  return {
    id: row.id,
    sessionId: row.learning_session_id ?? '',
    userId: 'local-user',
    vocabId: row.vocabulary_id,
    userAnswer: row.submitted_answer,
    correctAnswer: row.correct_answer,
    isCorrect: row.is_correct,
    attempts: row.attempts,
    timeTakenMs: row.time_taken_ms,
    xpAwarded: row.xp_awarded,
    practicedAt: row.created_at,
  }
}
