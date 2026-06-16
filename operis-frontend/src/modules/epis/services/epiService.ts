import { coreClient } from '@/lib/httpClient'
import type { EpiItem, CreateEpiPayload, UpdateEpiPayload } from '@/modules/epis/types/epi.types'

export const epiKeys = {
  all: ['epis'] as const,
  list: () => [...epiKeys.all, 'list'] as const,
  detail: (id: string) => [...epiKeys.all, 'detail', id] as const,
}

export async function fetchEpis(): Promise<EpiItem[]> {
  const { data } = await coreClient.get<EpiItem[]>('/api/epis')
  return data
}

export async function createEpi(payload: CreateEpiPayload): Promise<EpiItem> {
  const { data } = await coreClient.post<EpiItem>('/api/epis', payload)
  return data
}

export async function updateEpi({ id, ...payload }: UpdateEpiPayload): Promise<EpiItem> {
  const { data } = await coreClient.put<EpiItem>(`/api/epis/${id}`, payload)
  return data
}

export async function deactivateEpi(id: string): Promise<void> {
  await coreClient.delete(`/api/epis/${id}`)
}
