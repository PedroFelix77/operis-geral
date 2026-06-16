import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchIncidents, createIncident, updateIncident, incidentKeys } from '@/modules/incidents/services/incidentService'
import type { CreateIncidentPayload, UpdateIncidentPayload } from '@/modules/incidents/types/incident.types'

export function useIncidents(sectorId?: string) {
  return useQuery({
    queryKey: incidentKeys.list(sectorId),
    queryFn: () => fetchIncidents(sectorId),
    staleTime: 60 * 1000,
  })
}

export function useCreateIncident(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateIncidentPayload) => createIncident(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: incidentKeys.all })
      onSuccess?.()
    },
  })
}

export function useUpdateIncident(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateIncidentPayload) => updateIncident(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: incidentKeys.all })
      onSuccess?.()
    },
  })
}
