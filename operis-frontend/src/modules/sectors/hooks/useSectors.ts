import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchSectorsAdmin, createSector, updateSector,
  deactivateSector, reactivateSector, sectorKeys,
} from '@/modules/sectors/services/sectorService'
import type { CreateSectorPayload } from '@/modules/sectors/services/sectorService'

export function useSectorsAdmin() {
  return useQuery({
    queryKey: sectorKeys.list(),
    queryFn: fetchSectorsAdmin,
    staleTime: 60 * 1000,
  })
}

export function useCreateSector(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: CreateSectorPayload) => createSector(p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: sectorKeys.all }); onSuccess?.() },
  })
}

export function useUpdateSector(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...p }: CreateSectorPayload & { id: string }) => updateSector(id, p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: sectorKeys.all }); onSuccess?.() },
  })
}

export function useDeactivateSector() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deactivateSector(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: sectorKeys.all }),
  })
}

export function useReactivateSector() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reactivateSector(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: sectorKeys.all }),
  })
}
