import { coreClient } from '@/lib/httpClient'
import type { PositionItem, CreatePositionPayload, UpdatePositionPayload } from '@/modules/positions/types/position.types'

export const positionKeys = {
  all: ['positions'] as const,
  list: () => [...positionKeys.all, 'list'] as const,
}

export async function fetchPositions(): Promise<PositionItem[]> {
  const { data } = await coreClient.get<PositionItem[]>('/api/positions')
  return data
}

export async function createPosition(payload: CreatePositionPayload): Promise<PositionItem> {
  const { data } = await coreClient.post<PositionItem>('/api/positions', payload)
  return data
}

export async function updatePosition({ id, ...payload }: UpdatePositionPayload): Promise<PositionItem> {
  const { data } = await coreClient.put<PositionItem>(`/api/positions/${id}`, payload)
  return data
}
