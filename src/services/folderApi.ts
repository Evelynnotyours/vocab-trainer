import { apiFetch } from './apiClient'

export interface ApiFolder {
  id: string
  name: string
  sort_order: number
  word_count: number
  created_at: string
  updated_at: string
}

export interface VocabFolder {
  id: string
  name: string
  sortOrder: number
  wordCount: number
  createdAt: string
  updatedAt: string
}

function mapFolder(row: ApiFolder): VocabFolder {
  return {
    id: row.id,
    name: row.name,
    sortOrder: row.sort_order,
    wordCount: row.word_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export const folderApi = {
  async list(): Promise<VocabFolder[]> {
    const rows = await apiFetch<ApiFolder[]>('/api/folders')
    return rows.map(mapFolder)
  },

  async create(name: string): Promise<VocabFolder> {
    const row = await apiFetch<ApiFolder>('/api/folders', {
      method: 'POST',
      body: JSON.stringify({ name }),
    })
    return mapFolder(row)
  },

  async update(
    id: string,
    payload: { name?: string; sortOrder?: number },
  ): Promise<VocabFolder> {
    const row = await apiFetch<ApiFolder>(`/api/folders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: payload.name,
        sort_order: payload.sortOrder,
      }),
    })
    return mapFolder(row)
  },

  async remove(id: string): Promise<void> {
    await apiFetch<void>(`/api/folders/${id}`, { method: 'DELETE' })
  },
}
