export type IncidentClassification =
  | 'NEAR_MISS'
  | 'ACCIDENT_WITHOUT_LEAVE'
  | 'ACCIDENT_WITH_LEAVE'
  | 'FATAL'

// Derived from correctiveMeasures + rootCause being filled
export type IncidentStatus = 'EM_ANALISE' | 'CONCLUIDO' | 'INATIVO'

export interface IncidentItem {
  id: string
  sectorId: string
  title: string
  description: string
  classification: IncidentClassification
  rootCause: string | null
  correctiveMeasures: string | null
  occurrenceDate: string
  occurrenceTime: string | null
  active: boolean
  createdAt: string
}

export interface CreateIncidentPayload {
  sectorId: string
  title: string
  description: string
  classification: IncidentClassification
  rootCause?: string
  correctiveMeasures?: string
  occurrenceDate: string
  occurrenceTime?: string
}

export interface UpdateIncidentPayload extends CreateIncidentPayload {
  id: string
}

export interface IncidentFilters {
  classification: IncidentClassification | ''
  dateFrom: string
  dateTo: string
}

// ─── Config maps ──────────────────────────────────────────────────────────────
export const CLASSIFICATION_CONFIG: Record<
  IncidentClassification,
  { label: string; classes: string; dot: string }
> = {
  NEAR_MISS: {
    label: 'Near Miss',
    classes: 'bg-surface-variant text-on-surface-variant',
    dot: 'bg-on-surface-variant',
  },
  ACCIDENT_WITHOUT_LEAVE: {
    label: 'Acid. s/ Afastamento',
    classes: 'bg-[#FFF9C4] text-[#F57F17]',
    dot: 'bg-[#F57F17]',
  },
  ACCIDENT_WITH_LEAVE: {
    label: 'Acid. c/ Afastamento',
    classes: 'bg-[#FFF3E0] text-[#E65100]',
    dot: 'bg-[#E65100]',
  },
  FATAL: {
    label: 'Fatal',
    classes: 'bg-error-container text-error',
    dot: 'bg-error',
  },
}

export const STATUS_CONFIG: Record<IncidentStatus, { label: string; classes: string; icon: string }> = {
  EM_ANALISE: { label: 'Em Análise', classes: 'text-tertiary', icon: 'clock' },
  CONCLUIDO: { label: 'Concluído', classes: 'text-primary', icon: 'check-circle-2' },
  INATIVO: { label: 'Inativo', classes: 'text-on-surface-variant', icon: 'circle-slash' },
}

/** Derives display status from the incident's fields */
export function deriveStatus(incident: IncidentItem): IncidentStatus {
  if (!incident.active) return 'INATIVO'
  const hasCorrectiveMeasures = !!incident.correctiveMeasures?.trim()
  return hasCorrectiveMeasures ? 'CONCLUIDO' : 'EM_ANALISE'
}

/** Derives a short reference code from UUID + year */
export function incidentRef(incident: IncidentItem): string {
  const year = incident.createdAt ? new Date(incident.createdAt).getFullYear() : 'XXXX'
  return `INC-${year}-${incident.id.slice(0, 6).toUpperCase()}`
}
