import { motion } from 'framer-motion'
import { Pencil, Trash2 } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import { VOCAB_DRAG_MIME, type VocabularyItem } from '../../types'

interface VocabularyCardProps {
  item: VocabularyItem
  viewMode: 'grid' | 'list'
  folderName?: string
  selected?: boolean
  onSelect?: (id: string) => void
  onEdit: (item: VocabularyItem) => void
  onDelete: (item: VocabularyItem) => void
}

export function VocabularyCard({
  item,
  viewMode,
  folderName,
  selected,
  onSelect,
  onEdit,
  onDelete,
}: VocabularyCardProps) {
  const pending = !item.koreanConfirmed
  const [dragging, setDragging] = useState(false)

  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData(VOCAB_DRAG_MIME, item.id)
    e.dataTransfer.setData('text/plain', item.id)
    e.dataTransfer.effectAllowed = 'move'
    setDragging(true)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={() => setDragging(false)}
      title="Drag onto a folder to move"
      className={`cursor-grab active:cursor-grabbing ${dragging ? 'opacity-45' : ''}`}
    >
      <motion.article
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`kw-card relative ${
          viewMode === 'list' ? 'flex items-start gap-4 px-5 py-4' : 'px-5 py-5'
        } ${selected ? 'ring-2 ring-kw-lime' : ''} ${dragging ? 'ring-2 ring-kw-orange' : ''}`}
      >
        {onSelect && (
          <label className="absolute right-4 top-4 flex items-center">
            <input
              type="checkbox"
              checked={!!selected}
              onChange={() => onSelect(item.id)}
              className="h-4 w-4 accent-kw-green"
              aria-label={`Select ${item.english}`}
            />
          </label>
        )}

        <div className={`min-w-0 flex-1 ${onSelect ? 'pr-8' : ''}`}>
          <div className="flex flex-wrap gap-2">
            {folderName && (
              <span className="rounded-full bg-kw-orange/20 px-2.5 py-0.5 text-xs font-extrabold text-kw-orange">
                {folderName}
              </span>
            )}
            <span className="rounded-full bg-kw-mint px-2.5 py-0.5 text-xs font-extrabold text-kw-green">
              {item.category}
            </span>
            <span className="rounded-full bg-kw-ice px-2.5 py-0.5 text-xs font-extrabold capitalize text-kw-green">
              {item.difficulty}
            </span>
            {pending && (
              <span className="rounded-full bg-kw-orange/20 px-2.5 py-0.5 text-xs font-extrabold text-kw-orange">
                Korean pending
              </span>
            )}
            {item.partOfSpeech && (
              <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-extrabold text-kw-green/70">
                {item.partOfSpeech}
              </span>
            )}
          </div>

          <p className="mt-3 text-2xl font-black tracking-tight text-kw-green">
            {pending ? '번역 대기' : item.korean}
          </p>
          {!pending && item.romanization && (
            <p className="text-sm font-bold text-kw-green/50">{item.romanization}</p>
          )}
          <p className="mt-2 font-black text-kw-green">{item.english}</p>
          <p className="font-bold text-kw-green/65">
            {item.myanmar || 'Myanmar —'}
          </p>
          {item.exampleKo && (
            <p className="mt-2 text-sm font-bold text-kw-green/55">
              예: {item.exampleKo}
            </p>
          )}
        </div>

        <div
          className={`flex gap-2 ${viewMode === 'list' ? 'shrink-0' : 'mt-4'}`}
        >
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="rounded-[1rem] bg-kw-ice p-2 text-kw-green transition hover:brightness-95"
            aria-label={`Edit ${item.english}`}
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="rounded-[1rem] bg-kw-orange/15 p-2 text-kw-orange transition hover:bg-kw-orange/25"
            aria-label={`Delete ${item.english}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </motion.article>
    </div>
  )
}
