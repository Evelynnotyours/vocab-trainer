import {
  VOCAB_CATEGORIES,
  VOCAB_DIFFICULTIES,
  type VocabSort,
  type VocabViewMode,
} from '../../types'
import { LayoutGrid, List } from 'lucide-react'

interface VocabularyFiltersProps {
  category: string
  difficulty: string
  sort: VocabSort
  viewMode: VocabViewMode
  onCategoryChange: (value: string) => void
  onDifficultyChange: (value: string) => void
  onSortChange: (value: VocabSort) => void
  onViewModeChange: (value: VocabViewMode) => void
}

export function VocabularyFilters({
  category,
  difficulty,
  sort,
  viewMode,
  onCategoryChange,
  onDifficultyChange,
  onSortChange,
  onViewModeChange,
}: VocabularyFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="rounded-[1.1rem] bg-kw-soft px-4 py-2.5 font-extrabold text-kw-green outline-none"
        aria-label="Filter by category"
      >
        <option value="all">All categories</option>
        {VOCAB_CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        value={difficulty}
        onChange={(e) => onDifficultyChange(e.target.value)}
        className="rounded-[1.1rem] bg-kw-soft px-4 py-2.5 font-extrabold text-kw-green outline-none"
        aria-label="Filter by difficulty"
      >
        <option value="all">All levels</option>
        {VOCAB_DIFFICULTIES.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as VocabSort)}
        className="rounded-[1.1rem] bg-kw-soft px-4 py-2.5 font-extrabold text-kw-green outline-none"
        aria-label="Sort vocabulary"
      >
        <option value="recent">Recently added</option>
        <option value="alpha-en">A–Z English</option>
        <option value="alpha-ko">A–Z Korean</option>
      </select>

      <div className="ml-auto flex gap-2">
        <button
          type="button"
          onClick={() => onViewModeChange('grid')}
          className={`rounded-[1.1rem] p-2.5 ${
            viewMode === 'grid'
              ? 'bg-kw-lime text-kw-green'
              : 'bg-kw-soft text-kw-green/60'
          }`}
          aria-label="Grid view"
        >
          <LayoutGrid className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange('list')}
          className={`rounded-[1.1rem] p-2.5 ${
            viewMode === 'list'
              ? 'bg-kw-lime text-kw-green'
              : 'bg-kw-soft text-kw-green/60'
          }`}
          aria-label="List view"
        >
          <List className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
