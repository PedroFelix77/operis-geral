export interface DashboardSummary {
  totalEmployees: number
  overallCompliance: number
  incidentsThisMonth: number
  expiringEpis: number
}

export interface SectorCompliance {
  sectorId: string
  sectorName: string
  complianceIndex: number
}

export interface RiskDistribution {
  totalEvaluated: number
  lowPercent: number
  mediumPercent: number
  highPercent: number
  criticalPercent: number
}

export interface DashboardAlert {
  employeeId: string
  employeeName: string
  message: string
  severity: 'critical' | 'warning'
}

export interface RecentIncident {
  id: string
  title: string
  sectorId: string
  sectorName: string
  occurrenceDate: string
  status: string
}
