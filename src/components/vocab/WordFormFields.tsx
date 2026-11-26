import type { ReactNode } from 'react'
import type { VocabFolder } from '../../services/folderApi'
import {
  VOCAB_CATEGORIES,
  VOCAB_DIFFICULTIES,
  type VocabCategory,
  type VocabDifficulty,
  type VocabFormInput,
} from '../../types'

interface WordFormFieldsProps {
  values: VocabFormInput
  onChange: (values: VocabFormInput) => void
  folders?: VocabFolder[]
}

export function WordFormFields({
  values,
  onChange,
  folders = [],
}: WordFormFieldsProps) {
  const koreanEmpty = !(values.korean ?? '').trim()

  const set = <K extends keyof VocabFormInput>(key: K, value: VocabFormInput[K]) => {
    onChange({ ...values, [key]: value })
  }

  return (
    <div className="space-y-3">
      <Field label="Folder">
        <select
          value={values.folderId ?? ''}
          onChange={(e) =>
            set('folderId', e.target.value ? e.target.value : null)
          }
          className="field-input"
        >
          <option value="">Unfiled</option>
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="English word" required>
        <input
          required
          value={values.english}
          onChange={(e) => set('english', e.target.value)}
          className="field-input"
          placeholder="e.g. Beautiful"
        />
      </Field>

      <Field label="Myanmar meaning (optional)">
        <input
          value={values.myanmar ?? ''}
          onChange={(e) => set('myanmar', e.target.value)}
          className="field-input"
          placeholder="e.g. လှပသော"
        />
      </Field>

      <Field label="Korean (Hangul)">
        <input
          lang="ko"
          value={values.korean ?? ''}
          onChange={(e) => set('korean', e.target.value)}
          className="field-input"
          placeholder="e.g. 아름다운"
        />
      </Field>

      {koreanEmpty && (
        <div className="rounded-[1.25rem] bg-kw-mint/80 px-4 py-3 text-sm font-bold text-kw-green">
          No Korean yet — this word stays out of Flashcards until you add Hangul.
        </div>
      )}

      <Field label="Romanization (optional)">
        <input
          value={values.romanization ?? ''}
          onChange={(e) => set('romanization', e.target.value)}
          className="field-input"
          placeholder="e.g. areumdaun"
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Category">
          <select
            value={values.category}
            onChange={(e) => set('category', e.target.value as VocabCategory)}
            className="field-input"
          >
            {VOCAB_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Difficulty">
          <select
            value={values.difficulty}
            onChange={(e) => set('difficulty', e.target.value as VocabDifficulty)}
            className="field-input"
          >
            {VOCAB_DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
  required,
}: {
  label: string
  children: ReactNode
  required?: boolean
}) {
  return (
    <label className="block text-left">
      <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-kw-green/60">
        {label}
        {required ? ' *' : ''}
      </span>
      {children}
    </label>
  )
}
