import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchTrainings, createTraining, updateTraining,
  deactivateTraining, reactivateTraining, trainingKeys,
} from '@/modules/trainings/services/trainingService'
import type { CreateTrainingPayload, UpdateTrainingPayload } from '@/modules/trainings/types/training.types'

export function useTrainings() {
  return useQuery({
    queryKey: trainingKeys.list(),
    queryFn: fetchTrainings,
    staleTime: 2 * 60 * 1000,
  })
}

export function useCreateTraining(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: CreateTrainingPayload) => createTraining(p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: trainingKeys.all }); onSuccess?.() },
  })
}

export function useUpdateTraining(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: UpdateTrainingPayload) => updateTraining(p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: trainingKeys.all }); onSuccess?.() },
  })
}

export function useDeactivateTraining() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deactivateTraining(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: trainingKeys.all }),
  })
}

export function useReactivateTraining() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reactivateTraining(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: trainingKeys.all }),
  })
}
