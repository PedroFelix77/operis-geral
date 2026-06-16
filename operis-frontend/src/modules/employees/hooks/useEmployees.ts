import { useQueries } from '@tanstack/react-query'
import {
  employeeKeys,
  fetchComplianceAlerts,
  fetchEmployees,
  fetchPositions,
  fetchSectors,
} from '@/modules/employees/services/employeeService'
import { enrichEmployees } from '@/modules/employees/utils/employee.utils'

export function useEmployees() {
  const results = useQueries({
    queries: [
      { queryKey: employeeKeys.list(), queryFn: fetchEmployees },
      { queryKey: employeeKeys.sectors(), queryFn: fetchSectors },
      { queryKey: employeeKeys.positions(), queryFn: fetchPositions },
      { queryKey: employeeKeys.alerts(), queryFn: fetchComplianceAlerts },
    ],
  })

  const [employeesQuery, sectorsQuery, positionsQuery, alertsQuery] = results

  const isLoading = employeesQuery.isLoading || sectorsQuery.isLoading || positionsQuery.isLoading
  const isError = employeesQuery.isError || sectorsQuery.isError || positionsQuery.isError

  const dashboardAvailable = !alertsQuery.isError && alertsQuery.data !== undefined

  const enriched = enrichEmployees(
    employeesQuery.data ?? [],
    sectorsQuery.data ?? [],
    positionsQuery.data ?? [],
    alertsQuery.data ?? [],
    dashboardAvailable,
  )

  return {
    employees: enriched,
    sectors: sectorsQuery.data ?? [],
    isLoading,
    isError,
    refetch: () => results.forEach((r) => r.refetch()),
  }
}
