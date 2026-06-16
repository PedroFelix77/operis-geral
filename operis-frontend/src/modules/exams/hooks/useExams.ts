import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchExams, createExam, updateExam,
  deactivateExam, reactivateExam, examKeys,
} from '@/modules/exams/services/examService'
import { fetchEmployees, employeeKeys } from '@/modules/employees/services/employeeService'
import type { ExamPayload } from '@/modules/exams/types/exam.types'

export function useExams() {
  return useQuery({
    queryKey: examKeys.list(),
    queryFn: fetchExams,
    staleTime: 60 * 1000,
  })
}

export function useEmployeesLite() {
  return useQuery({
    queryKey: employeeKeys.list(),
    queryFn: fetchEmployees,
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateExam(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (p: ExamPayload) => createExam(p),
    onSuccess: () => { qc.invalidateQueries({ queryKey: examKeys.all }); onSuccess?.() },
  })
}

export function useUpdateExam(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ExamPayload }) => updateExam(id, payload),
    onSuccess: () => { qc.invalidateQueries({ queryKey: examKeys.all }); onSuccess?.() },
  })
}

export function useDeactivateExam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deactivateExam(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: examKeys.all }),
  })
}

export function useReactivateExam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reactivateExam(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: examKeys.all }),
  })
}
