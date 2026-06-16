export type OccupationalExamType =
  | 'ADMISSION'
  | 'PERIODIC'
  | 'DISMISSAL'
  | 'RETURN_TO_WORK'
  | 'ROLE_CHANGE'

export type OccupationalExamResult = 'FIT' | 'FIT_WITH_RESTRICTIONS' | 'UNFIT'

export interface ExamItem {
  id: string
  employeeId: string
  type: OccupationalExamType
  completionDate: string
  expirationDate: string
  result: OccupationalExamResult
  doctorName: string | null
  doctorCrm: string | null
  observations: string | null
  active: boolean
  createdAt?: string
}

export interface ExamPayload {
  employeeId: string
  type: OccupationalExamType
  completionDate: string
  expirationDate: string
  result: OccupationalExamResult
  doctorName?: string
  doctorCrm?: string
  observations?: string
}

/** Derived validity based on expirationDate vs today */
export type ExamValidity = 'VALID' | 'EXPIRING' | 'EXPIRED'

export type ExamStatusFilter = 'all' | ExamValidity
export type ExamTypeFilter = OccupationalExamType | 'all'

export const TYPE_CONFIG: Record<OccupationalExamType, { label: string; classes: string }> = {
  ADMISSION: { label: 'Admissional', classes: 'bg-primary/10 text-primary border border-primary/20' },
  PERIODIC: { label: 'Periódico', classes: 'bg-tertiary/10 text-tertiary border border-tertiary/20' },
  DISMISSAL: { label: 'Demissional', classes: 'bg-error/10 text-error border border-error/20' },
  RETURN_TO_WORK: { label: 'Retorno ao Trabalho', classes: 'bg-secondary/15 text-on-secondary-container border border-secondary/30' },
  ROLE_CHANGE: { label: 'Mudança de Função', classes: 'bg-surface-variant text-on-surface-variant border border-outline-variant' },
}

export const TYPE_OPTIONS = (Object.keys(TYPE_CONFIG) as OccupationalExamType[]).map((value) => ({
  value, label: TYPE_CONFIG[value].label,
}))

export const RESULT_CONFIG: Record<OccupationalExamResult, { label: string; classes: string; dot: string }> = {
  FIT: { label: 'Apto', classes: 'bg-primary/10 text-primary border border-primary/20', dot: 'bg-primary' },
  FIT_WITH_RESTRICTIONS: { label: 'Apto com Restrições', classes: 'bg-tertiary/10 text-tertiary border border-tertiary/20', dot: 'bg-tertiary' },
  UNFIT: { label: 'Inapto', classes: 'bg-error/10 text-error border border-error/20', dot: 'bg-error' },
}

export const RESULT_OPTIONS = (Object.keys(RESULT_CONFIG) as OccupationalExamResult[]).map((value) => ({
  value, label: RESULT_CONFIG[value].label,
}))

export const VALIDITY_CONFIG: Record<ExamValidity, { label: string; classes: string; dot: string }> = {
  VALID: { label: 'Válido', classes: 'bg-primary/10 text-primary border border-primary/20', dot: 'bg-primary' },
  EXPIRING: { label: 'A Vencer', classes: 'bg-tertiary/10 text-tertiary border border-tertiary/20', dot: 'bg-tertiary' },
  EXPIRED: { label: 'Vencido', classes: 'bg-error/10 text-error border border-error/20', dot: 'bg-error' },
}

const EXPIRING_WINDOW_DAYS = 30

export function examValidity(expirationDate: string): ExamValidity {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exp = new Date(expirationDate)
  exp.setHours(0, 0, 0, 0)
  const diffDays = Math.round((exp.getTime() - today.getTime()) / 86_400_000)
  if (diffDays < 0) return 'EXPIRED'
  if (diffDays <= EXPIRING_WINDOW_DAYS) return 'EXPIRING'
  return 'VALID'
}

export function formatDate(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('pt-BR')
}
