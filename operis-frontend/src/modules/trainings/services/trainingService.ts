import { coreClient } from '@/lib/httpClient'
import type { TrainingItem, CreateTrainingPayload, UpdateTrainingPayload } from '@/modules/trainings/types/training.types'

export const trainingKeys = {
  all: ['trainings'] as const,
  list: () => [...trainingKeys.all, 'list'] as const,
  detail: (id: string) => [...trainingKeys.all, 'detail', id] as const,
}

export async function fetchTrainings(): Promise<TrainingItem[]> {
  const { data } = await coreClient.get<TrainingItem[]>('/api/trainings')
  return data
}

export async function createTraining(payload: CreateTrainingPayload): Promise<TrainingItem> {
  const { data } = await coreClient.post<TrainingItem>('/api/trainings', payload)
  return data
}

export async function updateTraining({ id, ...payload }: UpdateTrainingPayload): Promise<TrainingItem> {
  const { data } = await coreClient.put<TrainingItem>(`/api/trainings/${id}`, payload)
  return data
}

export async function deactivateTraining(id: string): Promise<TrainingItem> {
  const { data } = await coreClient.delete<TrainingItem>(`/api/trainings/${id}`)
  return data
}

export async function reactivateTraining(id: string): Promise<TrainingItem> {
  const { data } = await coreClient.patch<TrainingItem>(`/api/trainings/${id}/reactivate`)
  return data
}
