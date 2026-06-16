import { auditClient } from '@/lib/httpClient'
import type { AuditLogItem } from '@/modules/audit/types/audit.types'

export const auditKeys = {
  all: ['audit-logs'] as const,
  list: (entity: string, source: string) => [...auditKeys.all, 'list', entity, source] as const,
}

export interface AuditQuery {
  entity?: string
  source?: string
}

export async function fetchAuditLogs(query: AuditQuery = {}): Promise<AuditLogItem[]> {
  // Backend filters are mutually exclusive (first match wins): entity takes precedence over source.
  const params: Record<string, string> = {}
  if (query.entity) params.entity = query.entity
  else if (query.source) params.source = query.source

  const { data } = await auditClient.get<AuditLogItem[]>('/api/audit-logs', { params })
  return data
}
