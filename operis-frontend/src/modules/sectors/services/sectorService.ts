import { coreClient } from '@/lib/httpClient'
import type { Sector } from '@/modules/employees/types/employee.types'

export const sectorKeys = {
  all: ['sectors'] as const,
  list: () => [...sectorKeys.all, 'list'] as const,
}

export interface CreateSectorPayload {
  sectorName: string
  description?: string
}

export async function fetchSectorsAdmin(): Promise<Sector[]> {
  const { data } = await coreClient.get<Sector[]>('/api/sectors')
  return data
}

export async function createSector(payload: CreateSectorPayload): Promise<Sector> {
  const { data } = await coreClient.post<Sector>('/api/sectors', payload)
  return data
}

export async function updateSector(id: string, payload: CreateSectorPayload): Promise<Sector> {
  const { data } = await coreClient.put<Sector>(`/api/sectors/${id}`, payload)
  return data
}

export async function deactivateSector(id: string): Promise<Sector> {
  const { data } = await coreClient.delete<Sector>(`/api/sectors/${id}`)
  return data
}

export async function reactivateSector(id: string): Promise<Sector> {
  const { data } = await coreClient.patch<Sector>(`/api/sectors/${id}/reactivate`)
  return data
}
