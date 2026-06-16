import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchEpis, createEpi, updateEpi, epiKeys } from '@/modules/epis/services/epiService'
import type { CreateEpiPayload, UpdateEpiPayload } from '@/modules/epis/types/epi.types'

export function useEpis() {
  return useQuery({
    queryKey: epiKeys.list(),
    queryFn: fetchEpis,
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreateEpi(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateEpiPayload) => createEpi(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: epiKeys.list() })
      onSuccess?.()
    },
  })
}

export function useUpdateEpi(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateEpiPayload) => updateEpi(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: epiKeys.list() })
      onSuccess?.()
    },
  })
}
