import { coreClient } from '@/lib/httpClient'
import type { IncidentItem, CreateIncidentPayload, UpdateIncidentPayload } from '@/modules/incidents/types/incident.types'

export const incidentKeys = {
  all: ['incidents'] as const,
  list: (sectorId?: string) => [...incidentKeys.all, 'list', sectorId ?? 'all'] as const,
  detail: (id: string) => [...incidentKeys.all, 'detail', id] as const,
}

export async function fetchIncidents(sectorId?: string): Promise<IncidentItem[]> {
  const params = sectorId ? { sectorId } : {}
  const { data } = await coreClient.get<IncidentItem[]>('/api/incidents', { params })
  return data
}

export async function createIncident(payload: CreateIncidentPayload): Promise<IncidentItem> {
  const { data } = await coreClient.post<IncidentItem>('/api/incidents', payload)
  return data
}

export async function updateIncident({ id, ...payload }: UpdateIncidentPayload): Promise<IncidentItem> {
  const { data } = await coreClient.put<IncidentItem>(`/api/incidents/${id}`, payload)
  return data
}
