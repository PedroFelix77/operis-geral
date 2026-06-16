import type { BadgeVariant } from '@/components/ui/Badge'
import type { RiskDistribution, SectorCompliance } from '@/modules/dashboard/types/dashboard.types'

const RISK_COLORS = {
  low: '#0d631b',
  medium: '#b9f474',
  high: '#0054a7',
  critical: '#ba1a1a',
  empty: '#bfcaba',
} as const

export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR')
}

export function formatPercent(value: number): string {
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`
}

export function formatDate(date: string): string {
  if (!date) return '—'
  const parsed = new Date(date + 'T00:00:00')
  return parsed.toLocaleDateString('pt-BR')
}

export function truncateLabel(label: string, max = 10): string {
  return label.length > max ? `${label.slice(0, max)}.` : label
}

export function sectorBarColor(complianceIndex: number): string {
  if (complianceIndex < 60) return 'bg-secondary'
  if (complianceIndex < 80) return 'bg-tertiary'
  return 'bg-primary-container'
}

export function mapSectorsToBars(sectors: SectorCompliance[]) {
  return sectors.map((sector) => ({
    key: sector.sectorId,
    label: truncateLabel(sector.sectorName),
    fullName: sector.sectorName,
    value: Math.min(100, Math.max(0, sector.complianceIndex)),
    color: sectorBarColor(sector.complianceIndex),
  }))
}

export function mapRiskToChart(risk: RiskDistribution) {
  const items = [
    { label: 'Baixo', value: risk.lowPercent, color: 'bg-primary' },
    { label: 'Médio', value: risk.mediumPercent, color: 'bg-secondary-container' },
    { label: 'Alto', value: risk.highPercent, color: 'bg-tertiary' },
    { label: 'Crítico', value: risk.criticalPercent, color: 'bg-error' },
  ]

  return {
    totalEvaluated: risk.totalEvaluated,
    items,
    gradient: buildRiskGradient(risk),
  }
}

function buildRiskGradient(risk: RiskDistribution): string {
  const segments = [
    { pct: risk.lowPercent, color: RISK_COLORS.low },
    { pct: risk.mediumPercent, color: RISK_COLORS.medium },
    { pct: risk.highPercent, color: RISK_COLORS.high },
    { pct: risk.criticalPercent, color: RISK_COLORS.critical },
  ]

  const total = segments.reduce((sum, s) => sum + s.pct, 0)
  if (total === 0) {
    return `conic-gradient(${RISK_COLORS.empty} 0% 100%)`
  }

  let cursor = 0
  const stops = segments
    .filter((s) => s.pct > 0)
    .map((s) => {
      const start = cursor
      cursor += (s.pct / total) * 100
      return `${s.color} ${start}% ${cursor}%`
    })

  return `conic-gradient(${stops.join(', ')})`
}

export function incidentStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case 'Crítico':
      return 'critical'
    case 'Em Análise':
      return 'info'
    case 'Aguardando DOCs':
      return 'pending'
    case 'Resolvido':
      return 'compliant'
    default:
      return 'neutral'
  }
}

export function alertSeverityClass(severity: string): string {
  return severity === 'critical' ? 'text-error' : 'text-secondary'
}
