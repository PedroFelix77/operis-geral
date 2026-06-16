export interface Employee {
  id: string
  sectorId: string
  positionId: string
  userId: string | null
  name: string
  cpf: string
  registrationNumber: string | null
  admissionDate: string
  active: boolean
  createdAt: string
}

export interface Sector {
  id: string
  name: string
  description: string | null
  active: boolean
}

export type RiskLevel = 'NORMAL' | 'HIGH' | 'CRITICAL'

export interface Position {
  id: string
  positionName: string
  description: string | null
  riskLevel: RiskLevel
  active: boolean
}

export type ComplianceStatus = 'CONFORME' | 'NÃO CONFORME' | 'PENDENTE' | 'SEM DADOS'

export interface EnrichedEmployee extends Employee {
  sectorName: string
  positionName: string
  complianceStatus: ComplianceStatus
}

export interface EmployeeFilters {
  search: string
  sectorId: string
  complianceStatus: ComplianceStatus | ''
}
