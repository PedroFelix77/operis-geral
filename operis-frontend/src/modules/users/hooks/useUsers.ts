import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchUsers, createUser, updateUser,
  deactivateUser, reactivateUser, userKeys,
} from '@/modules/users/services/userService'
import type { CreateUserPayload, UpdateUserPayload } from '@/modules/users/types/user.types'

export function useUsers() {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: fetchUsers,
    staleTime: 60 * 1000,
  })
}

export function useCreateUser(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: CreateUserPayload) => createUser(p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: userKeys.all }); onSuccess?.() },
  })
}

export function useUpdateUser(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: UpdateUserPayload) => updateUser(p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: userKeys.all }); onSuccess?.() },
  })
}

export function useDeactivateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deactivateUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.all }),
  })
}

export function useReactivateUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reactivateUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.all }),
  })
}
