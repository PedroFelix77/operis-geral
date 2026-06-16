import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchEpiRequests, approveRequest, rejectRequest, deliverRequest,
  fetchPublicEpis, submitPublicEpiRequest, epiRequestKeys,
} from '@/modules/epi-requests/services/epiRequestService'
import type { EpiRequestStatus } from '@/modules/epi-requests/types/epiRequest.types'

export function useEpiRequests(status?: EpiRequestStatus) {
  return useQuery({
    queryKey: epiRequestKeys.list(status),
    queryFn: () => fetchEpiRequests(status),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  })
}

export function usePublicEpis() {
  return useQuery({
    queryKey: ['public-epis'],
    queryFn: fetchPublicEpis,
    staleTime: 10 * 60 * 1000,
  })
}

export function useApproveRequest(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => approveRequest(id, note),
    onSuccess: () => { qc.invalidateQueries({ queryKey: epiRequestKeys.all }); onSuccess?.() },
  })
}

export function useRejectRequest(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => rejectRequest(id, note),
    onSuccess: () => { qc.invalidateQueries({ queryKey: epiRequestKeys.all }); onSuccess?.() },
  })
}

export function useDeliverRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deliverRequest(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: epiRequestKeys.all }),
  })
}

export function useSubmitPublicRequest(onSuccess?: () => void) {
  return useMutation({
    mutationFn: submitPublicEpiRequest,
    onSuccess,
  })
}
