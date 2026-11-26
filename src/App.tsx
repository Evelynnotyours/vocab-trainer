import { useEffect, useMemo, useState } from 'react'
import { AppShell } from './components/layout/AppShell'
import { LessonComplete } from './components/lesson/LessonComplete'
import { LessonScreen } from './components/lesson/LessonScreen'
import { LocalStorageMigrationBanner } from './components/migration/LocalStorageMigrationBanner'
import { useLesson } from './hooks/useLesson'
import { useVocab } from './hooks/useVocab'
import { DashboardPage } from './pages/DashboardPage'
import { FlashcardsPage } from './pages/FlashcardsPage'
import { SmartReviewPage } from './pages/SmartReviewPage'
import { VocabularyPage } from './pages/VocabularyPage'
import { learningApi } from './services/learningApi'
import type {
  LessonPhase,
  NavPage,
  PracticeMode,
  PracticeSetup,
  QuestionCount,
} from './types'

export default function App() {
  const {
    items,
    folders,
    practiceable,
    userId,
    loading,
    error,
    addItem,
    updateItem,
    removeItem,
    addFolder,
    renameFolder,
    removeFolder,
    filterItems,
    refresh,
  } = useVocab()
  const lesson = useLesson(practiceable, userId)

  const [navPage, setNavPage] = useState<NavPage>('dashboard')
  const [lessonPhase, setLessonPhase] = useState<LessonPhase>('idle')
  const [lastSetup, setLastSetup] = useState<PracticeSetup | null>(null)
  const [practiceFolderId, setPracticeFolderId] = useState<string | null>(null)
  const [totalXp, setTotalXp] = useState(0)
  const [streak, setStreak] = useState(0)

  const vocabById = useMemo(
    () => new Map(practiceable.map((v) => [v.id, v])),
    [practiceable],
  )

  const refreshProgress = async () => {
    try {
      const progress = await learningApi.progress()
      setTotalXp(progress.total_xp)
      setStreak(progress.current_streak)
    } catch {
      // API may be down during first boot
    }
  }

  useEffect(() => {
    void refreshProgress()
  }, [items.length, lesson.completed])

  useEffect(() => {
    if (!lesson.completed) return
    void lesson.persistCompletion().then(() => {
      void refreshProgress()
    })
    setLessonPhase('complete')
  }, [lesson.completed, lesson.persistCompletion])

  const handleStart = (options: {
    mode: PracticeMode
    questionCount: QuestionCount
    selectedIds?: string[]
    folderId?: string
  }) => {
    const count = lesson.startLesson(options)
    if (count === 0) return
    setLastSetup({
      mode: options.mode,
      questionCount: options.questionCount,
      selectedIds: options.selectedIds ?? [],
      folderId: options.folderId,
    })
    setPracticeFolderId(options.folderId ?? null)
    setNavPage('flashcards')
    setLessonPhase('lesson')
  }

  const handlePracticeFolder = (folderId: string) => {
    setPracticeFolderId(folderId)
    setNavPage('flashcards')
    setLessonPhase('idle')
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
    if (!lastSetup) {
      setLessonPhase('idle')
      setNavPage('flashcards')
      return
    }
    const count = lesson.startLesson(lastSetup)
    if (count === 0) {
      setLessonPhase('idle')
      setNavPage('flashcards')
      return
    }
    setLessonPhase('lesson')
  }

  const handleReviewMistakes = () => {
    const ids = lesson.stats.mistakeVocabIds
    lesson.resetLesson()
    if (ids.length === 0) {
      setLessonPhase('idle')
      setNavPage('review')
      return
    }
    const count = lesson.startLesson({
      mode: 'selected',
      questionCount: 'all',
      selectedIds: ids,
    })
    if (count === 0) {
      setLessonPhase('idle')
      setNavPage('review')
      return
    }
    setLastSetup({
      mode: 'mistakes',
      questionCount: 10,
      selectedIds: ids,
    })
    setLessonPhase('lesson')
  }

  const handleBackToDashboard = () => {
    lesson.resetLesson()
    setLessonPhase('idle')
    setNavPage('dashboard')
  }

  if (lessonPhase === 'complete') {
    const learnedLabels = lesson.stats.learnedVocabIds
      .map((id) => vocabById.get(id)?.korean ?? id)
      .filter(Boolean)
    const needsPracticeLabels = lesson.stats.mistakeVocabIds
      .map((id) => vocabById.get(id)?.korean ?? id)
      .filter(Boolean)

    return (
      <div className="min-h-dvh bg-kw-green">
        <LessonComplete
          totalQuestions={lesson.stats.totalQuestions}
          correctCount={lesson.stats.correctCount}
          incorrectCount={lesson.stats.incorrectCount}
          xpEarned={lesson.stats.xpEarned}
          accuracy={lesson.stats.accuracy}
          learnedLabels={learnedLabels}
          needsPracticeLabels={needsPracticeLabels}
          onPracticeAgain={handlePracticeAgain}
          onReviewMistakes={handleReviewMistakes}
          onBackToDashboard={handleBackToDashboard}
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
      <LocalStorageMigrationBanner
        onImported={() => {
          void refresh()
          void refreshProgress()
        }}
      />
      {error && (
        <div className="bg-kw-orange/20 px-4 py-2 text-center text-sm font-bold text-kw-orange">
          {error}
        </div>
      )}
      {loading && (
        <div className="px-4 py-2 text-center text-sm font-bold text-kw-ice">
          Loading vocabulary from database…
        </div>
      )}
      {navPage === 'dashboard' && (
        <DashboardPage
          items={items}
          practiceableCount={practiceable.length}
          totalXp={totalXp}
          streak={streak}
          onOpenFlashcards={() => setNavPage('flashcards')}
          onOpenVocabulary={() => setNavPage('vocabulary')}
          onOpenReview={() => setNavPage('review')}
        />
      )}
      {navPage === 'vocabulary' && (
        <VocabularyPage
          items={items}
          folders={folders}
          onAdd={(values) => {
            void addItem(values)
          }}
          onUpdate={(id, values) => {
            void updateItem(id, values)
          }}
          onRemove={(id) => {
            void removeItem(id)
          }}
          onCreateFolder={addFolder}
          onRenameFolder={renameFolder}
          onDeleteFolder={removeFolder}
          onPracticeFolder={handlePracticeFolder}
          filterItems={filterItems}
        />
      )}
      {navPage === 'flashcards' && (
        <FlashcardsPage
          items={items}
          practiceable={practiceable}
          folders={folders}
          initialFolderId={practiceFolderId}
          onStartLesson={handleStart}
          onAddVocabulary={() => setNavPage('vocabulary')}
        />
      )}
      {navPage === 'review' && (
        <SmartReviewPage
          practiceable={practiceable}
          onStartLesson={handleStart}
          onOpenFlashcards={() => {
            setPracticeFolderId(null)
            setNavPage('flashcards')
          }}
        />
      )}
    </AppShell>
  )
}
