import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchPositions,
  createPosition,
  updatePosition,
  positionKeys,
} from '@/modules/positions/services/positionService'
import type { CreatePositionPayload, UpdatePositionPayload } from '@/modules/positions/types/position.types'

export function usePositions() {
  return useQuery({
    queryKey: positionKeys.list(),
    queryFn: fetchPositions,
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreatePosition(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePositionPayload) => createPosition(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: positionKeys.list() })
      // Invalida também o cache de positions usado pelo módulo de employees
      qc.invalidateQueries({ queryKey: ['positions'] })
      onSuccess?.()
    },
  })
}

export function useUpdatePosition(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdatePositionPayload) => updatePosition(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: positionKeys.list() })
      qc.invalidateQueries({ queryKey: ['positions'] })
      onSuccess?.()
    },
  })
}
