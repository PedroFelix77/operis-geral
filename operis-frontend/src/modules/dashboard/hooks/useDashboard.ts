import { useQueries } from '@tanstack/react-query'
import {
  dashboardKeys,
  fetchDashboardAlerts,
  fetchDashboardSummary,
  fetchRecentIncidents,
  fetchRiskDistribution,
  fetchSectorCompliance,
} from '@/modules/dashboard/services/dashboardService'

const ALERTS_LIMIT = 10
const INCIDENTS_LIMIT = 5

export function useDashboard() {
  const results = useQueries({
    queries: [
      {
        queryKey: dashboardKeys.summary(),
        queryFn: fetchDashboardSummary,
      },
      {
        queryKey: dashboardKeys.sectors(),
        queryFn: fetchSectorCompliance,
      },
      {
        queryKey: dashboardKeys.risks(),
        queryFn: fetchRiskDistribution,
      },
      {
        queryKey: dashboardKeys.alerts(ALERTS_LIMIT),
        queryFn: () => fetchDashboardAlerts(ALERTS_LIMIT),
      },
      {
        queryKey: dashboardKeys.incidents(INCIDENTS_LIMIT),
        queryFn: () => fetchRecentIncidents(INCIDENTS_LIMIT),
      },
    ],
  })

  const [summaryQuery, sectorsQuery, risksQuery, alertsQuery, incidentsQuery] = results

  const isLoading = results.some((r) => r.isLoading)
  const isError = results.some((r) => r.isError)

  return {
    summary: summaryQuery.data,
    sectors: sectorsQuery.data ?? [],
    risks: risksQuery.data,
    alerts: alertsQuery.data ?? [],
    incidents: incidentsQuery.data ?? [],
    isLoading,
    isError,
    refetch: () => results.forEach((r) => r.refetch()),
  }
}
