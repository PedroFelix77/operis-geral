import { coreClient } from '@/lib/httpClient'
import type { ExamItem, ExamPayload } from '@/modules/exams/types/exam.types'

export const examKeys = {
  all: ['occupational-exams'] as const,
  list: () => [...examKeys.all, 'list'] as const,
}

export async function fetchExams(): Promise<ExamItem[]> {
  const { data } = await coreClient.get<ExamItem[]>('/api/occupational-exams')
  return data
}

export async function createExam(payload: ExamPayload): Promise<ExamItem> {
  const { data } = await coreClient.post<ExamItem>('/api/occupational-exams', payload)
  return data
}

export async function updateExam(id: string, payload: ExamPayload): Promise<ExamItem> {
  const { data } = await coreClient.put<ExamItem>(`/api/occupational-exams/${id}`, payload)
  return data
}

export async function deactivateExam(id: string): Promise<ExamItem> {
  const { data } = await coreClient.delete<ExamItem>(`/api/occupational-exams/${id}`)
  return data
}

export async function reactivateExam(id: string): Promise<ExamItem> {
  const { data } = await coreClient.patch<ExamItem>(`/api/occupational-exams/${id}/reactivate`)
  return data
}
