import { motion } from 'framer-motion'
import { BookPlus } from 'lucide-react'

interface VocabularyEmptyStateProps {
  title?: string
  description?: string
  onAdd: () => void
}

export function VocabularyEmptyState({
  title = 'No vocabulary yet',
  description = 'Add your first word to start building a Hangul typing deck.',
  onAdd,
}: VocabularyEmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="kw-card flex flex-col items-center px-6 py-14 text-center"
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-kw-orange/20">
        <BookPlus className="h-8 w-8 text-kw-orange" />
      </div>
      <h3 className="text-2xl font-black tracking-tight text-kw-green">{title}</h3>
      <p className="mt-2 max-w-sm font-bold text-kw-green/65">{description}</p>
      <button type="button" onClick={onAdd} className="kw-btn-primary mt-6 px-6 py-3">
        Add Vocabulary
      </button>
    </motion.div>
  )
}
