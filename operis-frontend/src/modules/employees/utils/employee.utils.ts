import type { DashboardAlert } from '@/modules/dashboard/types/dashboard.types'
import type {
  ComplianceStatus,
  Employee,
  EnrichedEmployee,
  EmployeeFilters,
  Position,
  Sector,
} from '@/modules/employees/types/employee.types'

const AVATAR_PALETTES = [
  'bg-secondary-container text-on-secondary-container',
  'bg-tertiary-container text-on-tertiary-container',
  'bg-surface-variant text-on-surface',
  'bg-primary/10 text-primary',
] as const

export function avatarPalette(name: string): string {
  const code = name.charCodeAt(0) + (name.charCodeAt(1) ?? 0)
  return AVATAR_PALETTES[code % AVATAR_PALETTES.length]
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function maskCpf(cpf: string): string {
  const digits = cpf.replace(/\D/g, '')
  if (digits.length !== 11) return cpf
  return `***.${digits.slice(3, 6)}.***-${digits.slice(9)}`
}

export function resolveComplianceStatus(
  employeeId: string,
  alerts: DashboardAlert[],
  dashboardAvailable: boolean,
): ComplianceStatus {
  if (!dashboardAvailable) return 'SEM DADOS'
  const alert = alerts.find((a) => a.employeeId === employeeId)
  if (!alert) return 'CONFORME'
  return alert.severity === 'critical' ? 'NÃO CONFORME' : 'PENDENTE'
}

export function enrichEmployees(
  employees: Employee[],
  sectors: Sector[],
  positions: Position[],
  alerts: DashboardAlert[],
  dashboardAvailable: boolean,
): EnrichedEmployee[] {
  const sectorMap = new Map(sectors.map((s) => [s.id, s.name]))
  const positionMap = new Map(positions.map((p) => [p.id, p.positionName]))

  return employees
    .filter((e) => e.active)
    .map((e) => ({
      ...e,
      sectorName: sectorMap.get(e.sectorId) ?? '—',
      positionName: positionMap.get(e.positionId) ?? '—',
      complianceStatus: resolveComplianceStatus(e.id, alerts, dashboardAvailable),
    }))
}

export function applyFilters(employees: EnrichedEmployee[], filters: EmployeeFilters): EnrichedEmployee[] {
  return employees.filter((e) => {
    const search = filters.search.toLowerCase()
    if (search) {
      const matchName = e.name.toLowerCase().includes(search)
      const matchCpf = e.cpf.replace(/\D/g, '').includes(search.replace(/\D/g, ''))
      if (!matchName && !matchCpf) return false
    }
    if (filters.sectorId && e.sectorId !== filters.sectorId) return false
    if (filters.complianceStatus && e.complianceStatus !== filters.complianceStatus) return false
    return true
  })
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  return items.slice((page - 1) * pageSize, page * pageSize)
}

export function pageCount(total: number, pageSize: number): number {
  return Math.ceil(total / pageSize)
}

export const COMPLIANCE_CONFIG: Record<ComplianceStatus, { label: string; classes: string; dot: string }> = {
  CONFORME: {
    label: 'Conforme',
    classes: 'bg-primary/10 text-primary border border-primary/20',
    dot: 'bg-primary',
  },
  'NÃO CONFORME': {
    label: 'Não Conforme',
    classes: 'bg-error/10 text-error border border-error/20',
    dot: 'bg-error',
  },
  PENDENTE: {
    label: 'Pendente',
    classes: 'bg-tertiary/10 text-tertiary border border-tertiary/20',
    dot: 'bg-tertiary',
  },
  'SEM DADOS': {
    label: 'Sem Dados',
    classes: 'bg-surface-container-low text-on-surface-variant border border-outline-variant',
    dot: 'bg-outline-variant',
  },
}
