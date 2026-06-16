import { useQueries } from '@tanstack/react-query'
import {
  fetchEmployeeById,
  fetchEpiCatalogue,
  fetchTrainingCatalogue,
  fetchEmployeeEpis,
  fetchEmployeeTrainings,
  fetchEmployeeExams,
  fetchSectorIncidents,
  fetchSectors,
  fetchPositions,
  employeeKeys,
} from '@/modules/employees/services/employeeService'
import type { EmployeeEpiEnriched, EmployeeTrainingEnriched } from '../types/employeeDetail.types'

export function useEmployeeDetail(id: string) {
  const results = useQueries({
    queries: [
      {
        queryKey: employeeKeys.detail(id),
        queryFn: () => fetchEmployeeById(id),
        enabled: !!id,
      },
      {
        queryKey: employeeKeys.epiCatalogue(),
        queryFn: fetchEpiCatalogue,
        staleTime: 5 * 60 * 1000,
      },
      {
        queryKey: employeeKeys.trainingCatalogue(),
        queryFn: fetchTrainingCatalogue,
        staleTime: 5 * 60 * 1000,
      },
      {
        queryKey: employeeKeys.employeeEpis(id),
        queryFn: () => fetchEmployeeEpis(id),
        enabled: !!id,
      },
      {
        queryKey: employeeKeys.employeeTrainings(id),
        queryFn: () => fetchEmployeeTrainings(id),
        enabled: !!id,
      },
      {
        queryKey: employeeKeys.employeeExams(id),
        queryFn: () => fetchEmployeeExams(id),
        enabled: !!id,
      },
      {
        queryKey: employeeKeys.sectors(),
        queryFn: fetchSectors,
        staleTime: 5 * 60 * 1000,
      },
      {
        queryKey: employeeKeys.positions(),
        queryFn: fetchPositions,
        staleTime: 5 * 60 * 1000,
      },
    ],
  })

  const [employeeQ, epiCatalogueQ, trainingCatalogueQ, episQ, trainingsQ, examsQ, sectorsQ, positionsQ] = results

  const isLoading = employeeQ.isLoading
  const isError = employeeQ.isError
  const isRefreshing = results.some((r) => r.isFetching && !r.isLoading)

  const employee = employeeQ.data
  const epiCatalogue = epiCatalogueQ.data ?? []
  const trainingCatalogue = trainingCatalogueQ.data ?? []
  const rawEpis = episQ.data ?? []
  const rawTrainings = trainingsQ.data ?? []
  const exams = examsQ.data ?? []
  const sectors = sectorsQ.data ?? []
  const positions = positionsQ.data ?? []

  // Enrich EPIs with catalogue names
  const epis: EmployeeEpiEnriched[] = rawEpis.map((e) => {
    const cat = epiCatalogue.find((c) => c.id === e.epiId)
    return { ...e, epiName: cat?.name ?? 'EPI', caNumber: cat?.caNumber ?? null }
  })

  // Enrich trainings with catalogue names
  const trainings: EmployeeTrainingEnriched[] = rawTrainings.map((t) => {
    const cat = trainingCatalogue.find((c) => c.id === t.trainingId)
    return { ...t, trainingName: cat?.name ?? 'Treinamento', mandatory: cat?.mandatory ?? false }
  })

  const sectorName = sectors.find((s) => s.id === employee?.sectorId)?.name ?? '—'
  const positionName = positions.find((p) => p.id === employee?.positionId)?.positionName ?? '—'

  // Fetch sector incidents only when we know the employee's sectorId
  const sectorId = employee?.sectorId

  return {
    employee,
    epis,
    trainings,
    exams,
    sectors,
    positions,
    epiCatalogue,
    trainingCatalogue,
    sectorName,
    positionName,
    sectorId,
    isLoading,
    isError,
    isRefreshing,
    refetch: () => results.forEach((r) => r.refetch()),
  }
}

export function useEmployeeIncidents(sectorId: string | undefined) {
  return useQueries({
    queries: [
      {
        queryKey: employeeKeys.sectorIncidents(sectorId ?? ''),
        queryFn: () => fetchSectorIncidents(sectorId!),
        enabled: !!sectorId,
      },
    ],
  })[0]
}
