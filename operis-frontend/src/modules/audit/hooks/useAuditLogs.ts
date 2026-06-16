import { useQuery } from '@tanstack/react-query'
import { fetchAuditLogs, auditKeys } from '@/modules/audit/services/auditService'

export function useAuditLogs(entity: string, source: string) {
  return useQuery({
    queryKey: auditKeys.list(entity, source),
    queryFn: () => fetchAuditLogs({ entity, source }),
    staleTime: 30 * 1000,
  })
}
