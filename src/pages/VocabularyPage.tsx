import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AddWordModal } from '../components/vocab/AddWordModal'
import { EditWordModal } from '../components/vocab/EditWordModal'
import { FolderSidebar } from '../components/vocab/FolderSidebar'
import { VocabularyCard } from '../components/vocab/VocabularyCard'
import { VocabularyEmptyState } from '../components/vocab/VocabularyEmptyState'
import { VocabularyFilters } from '../components/vocab/VocabularyFilters'
import { VocabularySearch } from '../components/vocab/VocabularySearch'
import type { VocabFolder } from '../services/folderApi'
import type {
  FolderFilter,
  VocabFormInput,
  VocabSort,
  VocabViewMode,
  VocabularyItem,
} from '../types'
import { vocabularyToFormInput } from '../types'

interface VocabularyPageProps {
  items: VocabularyItem[]
  folders: VocabFolder[]
  onAdd: (values: VocabFormInput) => void
  onUpdate: (id: string, values: VocabFormInput) => void
  onRemove: (id: string) => void
  onCreateFolder: (name: string) => Promise<unknown> | void
  onRenameFolder: (id: string, name: string) => Promise<unknown> | void
  onDeleteFolder: (id: string) => Promise<unknown> | void
  onPracticeFolder: (folderId: string) => void
  filterItems: (options: {
    query?: string
    category?: string
    difficulty?: string
    folder?: string
    sort?: VocabSort
  }) => VocabularyItem[]
}

export function VocabularyPage({
  items,
  folders,
  onAdd,
  onUpdate,
  onRemove,
  onCreateFolder,
  onRenameFolder,
  onDeleteFolder,
  onPracticeFolder,
  filterItems,
}: VocabularyPageProps) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [difficulty, setDifficulty] = useState('all')
  const [folderFilter, setFolderFilter] = useState<FolderFilter>('all')
  const [sort, setSort] = useState<VocabSort>('recent')
  const [viewMode, setViewMode] = useState<VocabViewMode>('grid')
  const [addOpen, setAddOpen] = useState(false)
  const [editItem, setEditItem] = useState<VocabularyItem | null>(null)

  const filtered = useMemo(
    () =>
      filterItems({
        query,
        category,
        difficulty,
        folder: folderFilter,
        sort,
      }),
    [filterItems, query, category, difficulty, folderFilter, sort],
  )
  const pendingHangul = useMemo(
    () => items.filter((i) => !i.koreanConfirmed).length,
    [items],
  )
  const unfiledCount = useMemo(
    () => items.filter((i) => !i.folderId).length,
    [items],
  )
  const folderNameById = useMemo(
    () => new Map(folders.map((f) => [f.id, f.name])),
    [folders],
  )

  const defaultFolderId =
    folderFilter !== 'all' && folderFilter !== 'unfiled' ? folderFilter : null

  const activeFolderLabel =
    folderFilter === 'all'
      ? 'All words'
      : folderFilter === 'unfiled'
        ? 'Unfiled'
        : folderNameById.get(folderFilter) ?? 'Folder'

  const handleDelete = (item: VocabularyItem) => {
    if (window.confirm(`Delete “${item.english}”? This cannot be undone.`)) {
      onRemove(item.id)
    }
  }

  const handleDropWord = (vocabId: string, folderId: string | null) => {
    const item = items.find((row) => row.id === vocabId)
    if (!item) return
    if ((item.folderId ?? null) === folderId) return
    onUpdate(item.id, { ...vocabularyToFormInput(item), folderId })
  }

  const handleDropCreateFolder = async (vocabId: string, name: string) => {
    const created = await onCreateFolder(name)
    const folderId =
      created && typeof created === 'object' && 'id' in created
        ? String((created as { id: string }).id)
        : null
    if (!folderId) return
    handleDropWord(vocabId, folderId)
    setFolderFilter(folderId)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="kw-accent-bar mb-4" aria-hidden />
          <h1 className="text-4xl font-black tracking-tight text-kw-soft sm:text-5xl">
            My Vocabulary
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 font-bold text-kw-ice">
            <span className="rounded-full bg-kw-lime px-3 py-1 font-black text-kw-green">
              {items.length}
            </span>
            <span>saved word{items.length === 1 ? '' : 's'}</span>
            <span className="rounded-full bg-kw-ice px-3 py-1 font-black text-kw-green">
              {activeFolderLabel}
            </span>
            {pendingHangul > 0 && (
              <span className="rounded-full bg-kw-orange px-3 py-1 font-black text-kw-green">
                {pendingHangul} pending Hangul
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="kw-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3"
        >
          <Plus className="h-4 w-4" />
          Add New Word
        </button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <FolderSidebar
          folders={folders}
          active={folderFilter}
          totalCount={items.length}
          unfiledCount={unfiledCount}
          onSelect={setFolderFilter}
          onCreate={onCreateFolder}
          onRename={onRenameFolder}
          onDelete={onDeleteFolder}
          onPracticeFolder={onPracticeFolder}
          onDropWord={handleDropWord}
          onDropCreateFolder={handleDropCreateFolder}
        />

        <div className="min-w-0">
          <div className="mb-4">
            <VocabularySearch value={query} onChange={setQuery} />
          </div>

          <div className="mb-6 rounded-[1.75rem] bg-kw-panel/80 p-4">
            <VocabularyFilters
              category={category}
              difficulty={difficulty}
              sort={sort}
              viewMode={viewMode}
              onCategoryChange={setCategory}
              onDifficultyChange={setDifficulty}
              onSortChange={setSort}
              onViewModeChange={setViewMode}
            />
          </div>

          {items.length === 0 ? (
            <VocabularyEmptyState onAdd={() => setAddOpen(true)} />
          ) : filtered.length === 0 ? (
            <div className="kw-card px-6 py-10 text-center font-bold text-kw-green/70">
              No words in this folder match your filters.
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setAddOpen(true)}
                  className="kw-btn-primary px-5 py-3"
                >
                  Add word here
                </button>
              </div>
            </div>
          ) : (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid gap-3 sm:grid-cols-2 xl:grid-cols-3'
                  : 'flex flex-col gap-3'
              }
            >
              {filtered.map((item) => (
                <VocabularyCard
                  key={item.id}
                  item={item}
                  viewMode={viewMode}
                  folderName={
                    item.folderId
                      ? folderNameById.get(item.folderId)
                      : undefined
                  }
                  onEdit={setEditItem}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <AddWordModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSubmit={onAdd}
        folders={folders}
        defaultFolderId={defaultFolderId}
      />
      <EditWordModal
        open={!!editItem}
        item={editItem}
        onClose={() => setEditItem(null)}
        onSubmit={onUpdate}
        folders={folders}
      />
    </div>
  )
}
