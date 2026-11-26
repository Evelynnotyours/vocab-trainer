import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { VocabFolder } from '../../services/folderApi'
import type { VocabFormInput, VocabularyItem } from '../../types'
import { WordFormFields } from './WordFormFields'

interface EditWordModalProps {
  open: boolean
  item: VocabularyItem | null
  onClose: () => void
  onSubmit: (id: string, values: VocabFormInput) => void
  folders?: VocabFolder[]
}

export function EditWordModal({
  open,
  item,
  onClose,
  onSubmit,
  folders = [],
}: EditWordModalProps) {
  const [values, setValues] = useState<VocabFormInput | null>(null)

  useEffect(() => {
    if (item) {
      setValues({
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
      })
    }
  }, [item])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!item || !values?.english.trim()) return
    onSubmit(item.id, values)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && item && values && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-kw-green/60 p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            className="kw-card max-h-[90dvh] w-full max-w-lg overflow-y-auto p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight text-kw-green">
                Edit Word
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-[1rem] bg-kw-mint p-2 text-kw-green"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <WordFormFields
              values={values}
              onChange={setValues}
              folders={folders}
            />

            <div className="mt-6 flex gap-3">
              <button type="button" onClick={onClose} className="kw-btn-secondary flex-1 py-3">
                Cancel
              </button>
              <button type="submit" className="kw-btn-primary flex-1 py-3">
                Save changes
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
