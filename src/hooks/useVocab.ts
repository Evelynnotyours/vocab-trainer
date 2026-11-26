import { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_USER_ID } from '../data/mockVocabulary'
import { folderApi, type VocabFolder } from '../services/folderApi'
import { vocabularyApi } from '../services/vocabularyApi'
import { vocabularyService } from '../services/vocabularyService'
import type {
  VocabFormInput,
  VocabSort,
  VocabularyItem,
} from '../types'

export function useVocab(userId: string = DEFAULT_USER_ID) {
  const [items, setItems] = useState<VocabularyItem[]>([])
  const [folders, setFolders] = useState<VocabFolder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setError(null)
    try {
      const [data, folderRows] = await Promise.all([
        vocabularyApi.list(),
        folderApi.list(),
      ])
      setItems(data)
      setFolders(folderRows)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load vocabulary')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const addItem = useCallback(
    async (input: VocabFormInput) => {
      const created = await vocabularyApi.create(input)
      await refresh()
      return created
    },
    [refresh],
  )

  const updateItem = useCallback(
    async (id: string, input: VocabFormInput) => {
      const updated = await vocabularyApi.update(id, input)
      await refresh()
      return updated
    },
    [refresh],
  )

  const removeItem = useCallback(
    async (id: string) => {
      await vocabularyApi.remove(id)
      await refresh()
      return true
    },
    [refresh],
  )

  const addFolder = useCallback(
    async (name: string) => {
      const created = await folderApi.create(name)
      await refresh()
      return created
    },
    [refresh],
  )

  const renameFolder = useCallback(
    async (id: string, name: string) => {
      const updated = await folderApi.update(id, { name })
      await refresh()
      return updated
    },
    [refresh],
  )

  const removeFolder = useCallback(
    async (id: string) => {
      await folderApi.remove(id)
      await refresh()
      return true
    },
    [refresh],
  )

  const practiceable = useMemo(
    () => items.filter((i) => i.koreanConfirmed && i.korean.trim().length > 0),
    [items],
  )

  const filterItems = useCallback(
    (options: {
      query?: string
      category?: string
      difficulty?: string
      folder?: string
      sort?: VocabSort
    }) => vocabularyService.filterAndSort(items, options),
    [items],
  )

  return {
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
  }
}
