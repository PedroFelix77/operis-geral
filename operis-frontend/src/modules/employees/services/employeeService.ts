import { coreClient, dashboardClient } from '@/lib/httpClient'
import type { Employee, Position, Sector } from '@/modules/employees/types/employee.types'
import type { DashboardAlert } from '@/modules/dashboard/types/dashboard.types'
import type {
  EpiCatalogueItem,
  TrainingCatalogueItem,
  EmployeeEpiRaw,
  EmployeeTrainingRaw,
  EmployeeExamRaw,
  EmployeeIncidentRaw,
} from '@/modules/employees/types/employeeDetail.types'

export const employeeKeys = {
  all: ['employees'] as const,
  list: () => [...employeeKeys.all, 'list'] as const,
  detail: (id: string) => [...employeeKeys.all, 'detail', id] as const,
  sectors: () => ['sectors'] as const,
  positions: () => ['positions'] as const,
  alerts: () => ['dashboard', 'alerts', 100] as const,
  epiCatalogue: () => ['epis', 'catalogue'] as const,
  trainingCatalogue: () => ['trainings', 'catalogue'] as const,
  employeeEpis: (id: string) => ['employee-epis', id] as const,
  employeeTrainings: (id: string) => ['employee-trainings', id] as const,
  employeeExams: (id: string) => ['occupational-exams', id] as const,
  sectorIncidents: (sectorId: string) => ['incidents', 'sector', sectorId] as const,
}

export async function fetchEmployees(): Promise<Employee[]> {
  const { data } = await coreClient.get<Employee[]>('/api/employees')
  return data
}

export async function fetchSectors(): Promise<Sector[]> {
  const { data } = await coreClient.get<Sector[]>('/api/sectors')
  return data
}

export async function fetchPositions(): Promise<Position[]> {
  const { data } = await coreClient.get<Position[]>('/api/positions')
  return data
}

export async function fetchComplianceAlerts(): Promise<DashboardAlert[]> {
  try {
    const { data } = await dashboardClient.get<DashboardAlert[]>('/api/dashboard/alertas', {
      params: { limit: 500 },
    })
    return data
  } catch {
    return []
  }
}

// ─── Employee detail fetches ───────────────────────────────────────────────────

export async function fetchEmployeeById(id: string): Promise<Employee> {
  const { data } = await coreClient.get<Employee>(`/api/employees/${id}`)
  return data
}

export interface CreateEmployeePayload {
  sectorId: string
  positionId: string
  userId?: string
  name: string
  cpf: string
  registrationNumber?: string
  admissionDate: string
}

export async function createEmployee(payload: CreateEmployeePayload): Promise<Employee> {
  const { data } = await coreClient.post<Employee>('/api/employees', payload)
  return data
}

export async function fetchEpiCatalogue(): Promise<EpiCatalogueItem[]> {
  const { data } = await coreClient.get<EpiCatalogueItem[]>('/api/epis')
  return data
}

export async function fetchTrainingCatalogue(): Promise<TrainingCatalogueItem[]> {
  const { data } = await coreClient.get<TrainingCatalogueItem[]>('/api/trainings')
  return data
}

export async function fetchEmployeeEpis(employeeId: string): Promise<EmployeeEpiRaw[]> {
  const { data } = await coreClient.get<EmployeeEpiRaw[]>('/api/employee-epis', {
    params: { employeeId },
  })
  return data
}

export async function fetchEmployeeTrainings(employeeId: string): Promise<EmployeeTrainingRaw[]> {
  const { data } = await coreClient.get<EmployeeTrainingRaw[]>('/api/employee-trainings', {
    params: { employeeId },
  })
  return data
}

export async function fetchEmployeeExams(employeeId: string): Promise<EmployeeExamRaw[]> {
  const { data } = await coreClient.get<EmployeeExamRaw[]>('/api/occupational-exams', {
    params: { employeeId },
  })
  return data
}

export async function fetchSectorIncidents(sectorId: string): Promise<EmployeeIncidentRaw[]> {
  const { data } = await coreClient.get<EmployeeIncidentRaw[]>('/api/incidents', {
    params: { sectorId },
  })
  return data
}

// ─── Employee detail mutations ────────────────────────────────────────────────

export interface UpdateEmployeePayload {
  sectorId: string
  positionId: string
  name: string
  registrationNumber?: string
}

export async function updateEmployee(id: string, payload: UpdateEmployeePayload): Promise<Employee> {
  const { data } = await coreClient.put<Employee>(`/api/employees/${id}`, payload)
  return data
}

export interface AssignEpiPayload {
  employeeId: string
  epiId: string
  deliveryDate: string
  expirationDate: string
  notes?: string
}

export async function assignEmployeeEpi(payload: AssignEpiPayload): Promise<EmployeeEpiRaw> {
  const { data } = await coreClient.post<EmployeeEpiRaw>('/api/employee-epis', payload)
  return data
}

export type EpiReturnReason = 'TORN' | 'DAMAGED' | 'REPLACED' | 'EXPIRED' | 'TERMINATION'

export async function returnEmployeeEpi(id: string, returnReason: EpiReturnReason): Promise<EmployeeEpiRaw> {
  const { data } = await coreClient.patch<EmployeeEpiRaw>(`/api/employee-epis/${id}/return`, { returnReason })
  return data
}

export interface RegisterEmployeeTrainingPayload {
  employeeId: string
  trainingId: string
  completionDate: string
  expirationDate: string
  institution?: string
}

export async function registerEmployeeTraining(
  payload: RegisterEmployeeTrainingPayload,
): Promise<EmployeeTrainingRaw> {
  const { data } = await coreClient.post<EmployeeTrainingRaw>('/api/employee-trainings', payload)
  return data
}

export interface RegisterEmployeeExamPayload {
  employeeId: string
  type: 'ADMISSION' | 'PERIODIC' | 'DISMISSAL' | 'RETURN_TO_WORK' | 'ROLE_CHANGE'
  completionDate: string
  expirationDate: string
  result: 'FIT' | 'FIT_WITH_RESTRICTIONS' | 'UNFIT'
  doctorName?: string
  doctorCrm?: string
  observations?: string
}

export async function registerEmployeeExam(
  payload: RegisterEmployeeExamPayload,
): Promise<EmployeeExamRaw> {
  const { data } = await coreClient.post<EmployeeExamRaw>('/api/occupational-exams', payload)
  return data
}
