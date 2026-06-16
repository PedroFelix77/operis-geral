import { coreClient, publicCoreClient } from '@/lib/httpClient'
import type { EpiRequestItem, EpiRequestStatus, PublicEpiItem } from '@/modules/epi-requests/types/epiRequest.types'

export const epiRequestKeys = {
  all: ['epi-requests'] as const,
  list: (status?: string) => [...epiRequestKeys.all, 'list', status ?? 'all'] as const,
}

export async function fetchEpiRequests(status?: EpiRequestStatus): Promise<EpiRequestItem[]> {
  const params = status ? { status } : {}
  const { data } = await coreClient.get<EpiRequestItem[]>('/api/epi-requests', { params })
  return data
}

export async function approveRequest(id: string, responseNote?: string): Promise<EpiRequestItem> {
  const { data } = await coreClient.patch<EpiRequestItem>(`/api/epi-requests/${id}/approve`, { responseNote })
  return data
}

export async function rejectRequest(id: string, responseNote?: string): Promise<EpiRequestItem> {
  const { data } = await coreClient.patch<EpiRequestItem>(`/api/epi-requests/${id}/reject`, { responseNote })
  return data
}

export async function deliverRequest(id: string): Promise<EpiRequestItem> {
  const { data } = await coreClient.patch<EpiRequestItem>(`/api/epi-requests/${id}/deliver`)
  return data
}

// ─── Public (no-auth) endpoints ───────────────────────────────────────────────
export async function fetchPublicEpis(): Promise<PublicEpiItem[]> {
  const { data } = await publicCoreClient.get<PublicEpiItem[]>('/api/public/epis')
  return data
}

export async function submitPublicEpiRequest(payload: {
  cpf: string
  epiId: string
  reason: string
}): Promise<EpiRequestItem> {
  const { data } = await publicCoreClient.post<EpiRequestItem>('/api/public/epi-requests', payload)
  return data
}
