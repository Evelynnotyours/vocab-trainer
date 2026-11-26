import { DatabaseBackup, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { vocabularyApi } from '../../services/vocabularyApi'
import {
  markMigrationCompleted,
  readLocalVocabulary,
  shouldOfferMigration,
  toImportPayload,
} from '../../services/localMigration'

interface LocalStorageMigrationBannerProps {
  onImported: () => void
}

export function LocalStorageMigrationBanner({
  onImported,
}: LocalStorageMigrationBannerProps) {
  const [visible, setVisible] = useState(() => shouldOfferMigration())
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  if (!visible) return null

  const localCount = readLocalVocabulary().length

  const handleImport = async () => {
    setLoading(true)
    setMessage(null)
    try {
      const payload = toImportPayload(readLocalVocabulary())
      const result = await vocabularyApi.importItems(payload)
      markMigrationCompleted()
      setMessage(
        `Imported ${result.imported} word(s), skipped ${result.skipped} duplicate(s). Local data kept as backup.`,
      )
      setVisible(false)
      onImported()
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Import failed. Local data was not marked as migrated.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSkip = () => {
    markMigrationCompleted()
    setVisible(false)
  }

  return (
    <div className="border-b border-kw-lime/30 bg-kw-mint px-4 py-3 text-kw-green">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <DatabaseBackup className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-black">Import local vocabulary into PostgreSQL?</p>
            <p className="text-sm font-bold text-kw-green/75">
              Found {localCount} word(s) in this browser. Original local data stays until
              you clear it yourself.
            </p>
            {message && <p className="mt-1 text-sm font-bold">{message}</p>}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSkip}
            className="kw-btn-secondary px-4 py-2 text-sm"
            disabled={loading}
          >
            Not now
          </button>
          <button
            type="button"
            onClick={() => void handleImport()}
            className="kw-btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm"
            disabled={loading}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Import to database
          </button>
        </div>
      </div>
    </div>
  )
}
