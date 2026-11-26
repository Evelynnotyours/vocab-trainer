import { FolderPlus, Pencil, Trash2 } from 'lucide-react'
import { useState, type DragEvent, type FormEvent } from 'react'
import type { VocabFolder } from '../../services/folderApi'
import { VOCAB_DRAG_MIME, type FolderFilter } from '../../types'

interface FolderSidebarProps {
  folders: VocabFolder[]
  active: FolderFilter
  totalCount: number
  unfiledCount: number
  onSelect: (filter: FolderFilter) => void
  onCreate: (name: string) => Promise<unknown> | void
  onRename: (id: string, name: string) => Promise<unknown> | void
  onDelete: (id: string) => Promise<unknown> | void
  onPracticeFolder?: (folderId: string) => void
  onDropWord: (vocabId: string, folderId: string | null) => void
  onDropCreateFolder: (vocabId: string, name: string) => Promise<void> | void
}

function readVocabId(e: DragEvent): string | null {
  return (
    e.dataTransfer.getData(VOCAB_DRAG_MIME) ||
    e.dataTransfer.getData('text/plain') ||
    null
  )
}

export function FolderSidebar({
  folders,
  active,
  totalCount,
  unfiledCount,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  onPracticeFolder,
  onDropWord,
  onDropCreateFolder,
}: FolderSidebarProps) {
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [dragOverKey, setDragOverKey] = useState<string | null>(null)

  const submitCreate = async (e: FormEvent) => {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    await onCreate(name)
    setNewName('')
    setCreating(false)
  }

  const submitRename = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingId) return
    const name = editName.trim()
    if (!name) return
    await onRename(editingId, name)
    setEditingId(null)
    setEditName('')
  }

  const allowDrop = (e: DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDropOnTarget = (
    e: DragEvent,
    folderId: string | null,
    key: string,
  ) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverKey(null)
    const vocabId = readVocabId(e)
    if (!vocabId) return
    onDropWord(vocabId, folderId)
    if (key !== 'all') onSelect(key as FolderFilter)
  }

  const handleDropNewFolder = async (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragOverKey(null)
    const vocabId = readVocabId(e)
    if (!vocabId) return
    const name = window.prompt('New folder name')?.trim()
    if (!name) return
    await onDropCreateFolder(vocabId, name)
  }

  return (
    <aside className="kw-card flex h-fit flex-col gap-2 p-4 sm:sticky sm:top-4">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wide text-kw-green/60">
          Folders
        </p>
        <button
          type="button"
          onClick={() => setCreating((v) => !v)}
          className="inline-flex items-center gap-1 rounded-[1rem] bg-kw-mint px-2.5 py-1.5 text-xs font-extrabold text-kw-green"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          New
        </button>
      </div>

      <p className="mb-1 text-[11px] font-bold text-kw-green/50">
        Drag a word onto a folder to move it.
      </p>

      {creating && (
        <form onSubmit={submitCreate} className="mb-1 flex gap-2">
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="field-input py-2 text-sm"
            placeholder="Folder name"
          />
          <button type="submit" className="kw-btn-primary px-3 py-2 text-sm">
            Add
          </button>
        </form>
      )}

      <FolderRow
        label="All words"
        count={totalCount}
        active={active === 'all'}
        dropHighlight={false}
        onClick={() => onSelect('all')}
      />
      <FolderRow
        label="Unfiled"
        count={unfiledCount}
        active={active === 'unfiled'}
        dropHighlight={dragOverKey === 'unfiled'}
        onClick={() => onSelect('unfiled')}
        onDragOver={(e) => {
          allowDrop(e)
          setDragOverKey('unfiled')
        }}
        onDragLeave={() => setDragOverKey((k) => (k === 'unfiled' ? null : k))}
        onDrop={(e) => handleDropOnTarget(e, null, 'unfiled')}
      />

      <div
        onDragOver={(e) => {
          allowDrop(e)
          setDragOverKey('new')
        }}
        onDragLeave={() => setDragOverKey((k) => (k === 'new' ? null : k))}
        onDrop={(e) => {
          void handleDropNewFolder(e)
        }}
        className={`rounded-[1.1rem] border-2 border-dashed px-3 py-3 text-center text-xs font-extrabold transition ${
          dragOverKey === 'new'
            ? 'border-kw-orange bg-kw-orange/20 text-kw-orange'
            : 'border-kw-green/20 bg-[#eef6ef] text-kw-green/65'
        }`}
      >
        Drop here to create a new folder
      </div>

      <div className="my-1 h-px bg-kw-green/10" />

      {folders.length === 0 && (
        <p className="px-2 py-3 text-sm font-bold text-kw-green/55">
          No folders yet — create one, or drop a word above.
        </p>
      )}

      {folders.map((folder) =>
        editingId === folder.id ? (
          <form key={folder.id} onSubmit={submitRename} className="flex gap-2">
            <input
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="field-input py-2 text-sm"
            />
            <button type="submit" className="kw-btn-primary px-3 py-2 text-sm">
              Save
            </button>
          </form>
        ) : (
          <div key={folder.id} className="group relative">
            <FolderRow
              label={folder.name}
              count={folder.wordCount}
              active={active === folder.id}
              dropHighlight={dragOverKey === folder.id}
              onClick={() => onSelect(folder.id)}
              onDragOver={(e) => {
                allowDrop(e)
                setDragOverKey(folder.id)
              }}
              onDragLeave={() =>
                setDragOverKey((k) => (k === folder.id ? null : k))
              }
              onDrop={(e) => handleDropOnTarget(e, folder.id, folder.id)}
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
              {onPracticeFolder && folder.wordCount > 0 && (
                <button
                  type="button"
                  title="Practice this folder"
                  onClick={(e) => {
                    e.stopPropagation()
                    onPracticeFolder(folder.id)
                  }}
                  className="rounded-lg bg-kw-orange/20 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-kw-orange"
                >
                  Practice
                </button>
              )}
              <button
                type="button"
                aria-label={`Rename ${folder.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  setEditingId(folder.id)
                  setEditName(folder.name)
                }}
                className="rounded-lg bg-kw-ice p-1.5 text-kw-green"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label={`Delete ${folder.name}`}
                onClick={(e) => {
                  e.stopPropagation()
                  if (
                    window.confirm(
                      `Delete folder “${folder.name}”? Words stay in Unfiled.`,
                    )
                  ) {
                    void onDelete(folder.id)
                  }
                }}
                className="rounded-lg bg-kw-orange/15 p-1.5 text-kw-orange"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        ),
      )}
    </aside>
  )
}

function FolderRow({
  label,
  count,
  active,
  dropHighlight,
  onClick,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  label: string
  count: number
  active: boolean
  dropHighlight: boolean
  onClick: () => void
  onDragOver?: (e: DragEvent<HTMLButtonElement>) => void
  onDragLeave?: () => void
  onDrop?: (e: DragEvent<HTMLButtonElement>) => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex w-full items-center justify-between rounded-[1.1rem] px-3 py-2.5 text-left text-sm font-extrabold transition ${
        dropHighlight
          ? 'bg-kw-orange text-kw-green ring-2 ring-kw-orange/40'
          : active
            ? 'bg-kw-lime text-kw-green'
            : 'bg-[#eef6ef] text-kw-green hover:bg-kw-mint'
      }`}
    >
      <span className="truncate pr-8">{label}</span>
      <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-black">
        {count}
      </span>
    </button>
  )
}
