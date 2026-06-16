export type DetailTab = 'epis' | 'trainings' | 'exams' | 'incidents'

// ─── Catalogue items (raw from /api/epis, /api/trainings) ─────────────────────
export interface EpiCatalogueItem {
  id: string
  name: string
  caNumber: string | null
  active: boolean
}

export interface TrainingCatalogueItem {
  id: string
  name: string
  mandatory: boolean
  active: boolean
  validityDays: number
}

// ─── Raw responses from operis-core ───────────────────────────────────────────
export interface EmployeeEpiRaw {
  id: string
  employeeId: string
  epiId: string
  deliveryDate: string
  expirationDate: string
  status: 'VALID' | 'EXPIRED' | 'PENDING_RENEWAL' | 'RETURNED'
  notes: string | null
  returnedAt: string | null
  active: boolean
}

export interface EmployeeTrainingRaw {
  id: string
  employeeId: string
  trainingId: string
  completionDate: string
  expirationDate: string
  institution: string
  status: 'VALID' | 'EXPIRED' | 'PENDING'
  active: boolean
}

export interface EmployeeExamRaw {
  id: string
  employeeId: string
  type: 'ADMISSION' | 'PERIODIC' | 'DISMISSAL' | 'RETURN_TO_WORK' | 'ROLE_CHANGE'
  completionDate: string
  expirationDate: string
  result: 'FIT' | 'FIT_WITH_RESTRICTIONS' | 'UNFIT'
  doctorName: string
  doctorCrm: string
  observations: string | null
  active: boolean
}

export interface EmployeeIncidentRaw {
  id: string
  sectorId: string
  title: string
  description: string
  classification: 'NEAR_MISS' | 'ACCIDENT_WITHOUT_LEAVE' | 'ACCIDENT_WITH_LEAVE' | 'FATAL'
  occurrenceDate: string
  active: boolean
}

// ─── Enriched (catalogue joined) ──────────────────────────────────────────────
export interface EmployeeEpiEnriched extends EmployeeEpiRaw {
  epiName: string
  caNumber: string | null
}

export interface EmployeeTrainingEnriched extends EmployeeTrainingRaw {
  trainingName: string
  mandatory: boolean
}

// ─── Computed compliance summary ──────────────────────────────────────────────
export interface ComplianceSummary {
  overallIndex: number
  episTotal: number
  episValid: number
  trainingsTotal: number
  trainingsValid: number
  examsTotal: number
  examsValid: number
  incidentCount: number
  lastExamExpired: boolean
  lastExamDaysOverdue: number
}
