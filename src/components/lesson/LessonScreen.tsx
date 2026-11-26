import { useEffect } from 'react'
import type { FeedbackStatus, TypingQuestion } from '../../types'
import { AnswerFeedback } from './AnswerFeedback'
import { KoreanAnswerInput } from './KoreanAnswerInput'
import { LessonHeader } from './LessonHeader'
import { VocabularyPrompt } from './VocabularyPrompt'

interface LessonScreenProps {
  question: TypingQuestion
  current: number
  total: number
  input: string
  feedback: FeedbackStatus
  onInputChange: (value: string) => void
  onCheck: () => void
  onRetry: () => void
  onContinue: () => void
  onClose: () => void
  onOpenSettings: () => void
}

export function LessonScreen({
  question,
  current,
  total,
  input,
  feedback,
  onInputChange,
  onCheck,
  onRetry,
  onContinue,
  onClose,
  onOpenSettings,
}: LessonScreenProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && feedback === 'correct') {
        e.preventDefault()
        onContinue()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [feedback, onContinue])

  const inputDisabled = feedback === 'correct'

  return (
    <div className="relative flex min-h-dvh flex-col bg-kw-green">
      <LessonHeader
        current={current}
        total={total}
        onClose={onClose}
        onOpenSettings={onOpenSettings}
      />

      <main className="flex flex-1 flex-col justify-center gap-10 pb-36 pt-4">
        <VocabularyPrompt
          english={question.promptEnglish}
          myanmar={question.promptMyanmar}
          category={question.category ?? question.hint}
        />
        <KoreanAnswerInput
          value={input}
          onChange={onInputChange}
          onCheck={onCheck}
          onRetry={onRetry}
          disabled={inputDisabled}
        />
      </main>

      <AnswerFeedback
        status={feedback}
        correctAnswer={question.expectedKorean}
        onContinue={onContinue}
        onRetry={onRetry}
      />
    </div>
  )
}
