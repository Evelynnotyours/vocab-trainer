import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { VocabFolder } from '../../services/folderApi'
import type { VocabFormInput } from '../../types'
import { WordFormFields } from './WordFormFields'

interface AddWordModalProps {
  open: boolean
  onClose: () => void
  onSubmit: (values: VocabFormInput) => void
  folders?: VocabFolder[]
  defaultFolderId?: string | null
}

export function AddWordModal({
  open,
  onClose,
  onSubmit,
  folders = [],
  defaultFolderId = null,
}: AddWordModalProps) {
  const makeEmpty = (): VocabFormInput => ({
    english: '',
    myanmar: '',
    korean: '',
    romanization: '',
    category: 'Other',
    difficulty: 'beginner',
    folderId: defaultFolderId,
  })

  const [values, setValues] = useState<VocabFormInput>(makeEmpty)

  useEffect(() => {
    if (open) setValues(makeEmpty())
  }, [open, defaultFolderId])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!values.english.trim()) return
    onSubmit(values)
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-kw-green/60 p-4 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            className="kw-card max-h-[90dvh] w-full max-w-lg overflow-y-auto p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tight text-kw-green">
                Add New Word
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

            <form onSubmit={handleSubmit}>
              <WordFormFields
                values={values}
                onChange={setValues}
                folders={folders}
              />
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="kw-btn-secondary flex-1 py-3"
                >
                  Cancel
                </button>
                <button type="submit" className="kw-btn-primary flex-1 py-3">
                  Save word
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
