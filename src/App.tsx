import { useEffect, useState } from 'react'
import { AppShell } from './components/layout/AppShell'
import { LessonComplete } from './components/lesson/LessonComplete'
import { LessonScreen } from './components/lesson/LessonScreen'
import { useLesson } from './hooks/useLesson'
import { useVocab } from './hooks/useVocab'
import { DashboardPage } from './pages/DashboardPage'
import { FlashcardsPage } from './pages/FlashcardsPage'
import type { LessonPhase, NavPage, SessionSize } from './types'

export default function App() {
  const { items, userId } = useVocab()
  const lesson = useLesson(items, userId)

  const [navPage, setNavPage] = useState<NavPage>('dashboard')
  const [lessonPhase, setLessonPhase] = useState<LessonPhase>('idle')
  const [pendingSize, setPendingSize] = useState<SessionSize | null>(null)

  useEffect(() => {
    if (lesson.completed) {
      setLessonPhase('complete')
    }
  }, [lesson.completed])

  const handleStart = (size: SessionSize) => {
    const count = lesson.startLesson(size)
    if (count === 0) return
    setPendingSize(size)
    setNavPage('flashcards')
    setLessonPhase('lesson')
  }

  const handleExitLesson = () => {
    const inProgress =
      lesson.currentIndex > 0 ||
      lesson.feedback !== 'idle' ||
      lesson.input.trim().length > 0

    if (inProgress && !window.confirm('Exit this lesson? Progress will be lost.')) {
      return
    }

    lesson.resetLesson()
    setLessonPhase('idle')
    setNavPage('flashcards')
  }

  const handlePracticeAgain = () => {
    const size = pendingSize ?? 5
    const count = lesson.startLesson(size)
    if (count === 0) {
      setLessonPhase('idle')
      setNavPage('flashcards')
      return
    }
    setLessonPhase('lesson')
  }

  const handleExitComplete = () => {
    lesson.resetLesson()
    setLessonPhase('idle')
    setNavPage('flashcards')
  }

  // Full-screen immersive lesson — no shell chrome
  if (lessonPhase === 'complete') {
    return (
      <div className="min-h-dvh bg-kw-green">
        <LessonComplete
          totalQuestions={lesson.stats.totalQuestions}
          correctCount={lesson.stats.correctCount}
          xpEarned={lesson.stats.xpEarned}
          accuracy={lesson.stats.accuracy}
          onPracticeAgain={handlePracticeAgain}
          onExit={handleExitComplete}
        />
      </div>
    )
  }

  if (lessonPhase === 'lesson' && lesson.currentQuestion) {
    return (
      <LessonScreen
        question={lesson.currentQuestion}
        current={Math.min(lesson.currentIndex + 1, lesson.questions.length)}
        total={lesson.questions.length}
        input={lesson.input}
        feedback={lesson.feedback}
        onInputChange={lesson.setInput}
        onCheck={lesson.checkAnswer}
        onRetry={lesson.retry}
        onContinue={lesson.continueLesson}
        onClose={handleExitLesson}
        onOpenSettings={() =>
          window.alert('Settings coming soon. Keep typing Hangul!')
        }
      />
    )
  }

  return (
    <AppShell activePage={navPage} onNavigate={setNavPage}>
      {navPage === 'dashboard' ? (
        <DashboardPage
          items={items}
          onOpenFlashcards={() => setNavPage('flashcards')}
        />
      ) : (
        <FlashcardsPage items={items} onStartLesson={handleStart} />
      )}
    </AppShell>
  )
}
