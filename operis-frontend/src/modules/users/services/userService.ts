import { iamClient } from '@/lib/httpClient'
import type { UserItem, CreateUserPayload, UpdateUserPayload } from '@/modules/users/types/user.types'

export const userKeys = {
  all: ['users'] as const,
  list: () => [...userKeys.all, 'list'] as const,
}

export async function fetchUsers(): Promise<UserItem[]> {
  const { data } = await iamClient.get<UserItem[]>('/users')
  return data
}

export async function createUser(payload: CreateUserPayload): Promise<UserItem> {
  const { data } = await iamClient.post<UserItem>('/users', payload)
  return data
}

export async function updateUser({ id, ...payload }: UpdateUserPayload): Promise<UserItem> {
  const { data } = await iamClient.put<UserItem>(`/users/${id}`, payload)
  return data
}

export async function deactivateUser(id: string): Promise<UserItem> {
  const { data } = await iamClient.delete<UserItem>(`/users/${id}`)
  return data
}

export async function reactivateUser(id: string): Promise<UserItem> {
  const { data } = await iamClient.patch<UserItem>(`/users/${id}/reactivate`)
  return data
}
