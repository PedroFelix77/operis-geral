import { dashboardClient } from '@/lib/httpClient'
import type {
  DashboardAlert,
  DashboardSummary,
  RecentIncident,
  RiskDistribution,
  SectorCompliance,
} from '@/modules/dashboard/types/dashboard.types'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const,
  sectors: () => [...dashboardKeys.all, 'sectors'] as const,
  risks: () => [...dashboardKeys.all, 'risks'] as const,
  alerts: (limit: number) => [...dashboardKeys.all, 'alerts', limit] as const,
  incidents: (limit: number) => [...dashboardKeys.all, 'incidents', limit] as const,
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await dashboardClient.get<DashboardSummary>('/api/dashboard/summary')
  return data
}

export async function fetchSectorCompliance(): Promise<SectorCompliance[]> {
  const { data } = await dashboardClient.get<SectorCompliance[]>('/api/dashboard/conformidade/setores')
  return data
}

export async function fetchRiskDistribution(): Promise<RiskDistribution> {
  const { data } = await dashboardClient.get<RiskDistribution>('/api/dashboard/riscos/distribuicao')
  return data
}

export async function fetchDashboardAlerts(limit = 10): Promise<DashboardAlert[]> {
  const { data } = await dashboardClient.get<DashboardAlert[]>('/api/dashboard/alertas', {
    params: { limit },
  })
  return data
}

export async function fetchRecentIncidents(limit = 5): Promise<RecentIncident[]> {
  const { data } = await dashboardClient.get<RecentIncident[]>('/api/dashboard/incidentes/recentes', {
    params: { limit },
  })
  return data
}
