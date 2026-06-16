import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, PackageX } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/ui/Modal'
import { employeeKeys, returnEmployeeEpi, type EpiReturnReason } from '@/modules/employees/services/employeeService'
import type { EmployeeEpiEnriched } from '@/modules/employees/types/employeeDetail.types'

const REASON_OPTIONS: { value: EpiReturnReason; label: string }[] = [
  { value: 'TORN', label: 'Rasgado / desgastado' },
  { value: 'DAMAGED', label: 'Danificado' },
  { value: 'REPLACED', label: 'Substituído' },
  { value: 'EXPIRED', label: 'Vencido' },
  { value: 'TERMINATION', label: 'Desligamento' },
]

const schema = z.object({
  returnReason: z.enum(['TORN', 'DAMAGED', 'REPLACED', 'EXPIRED', 'TERMINATION']),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  employeeId: string
  epi: EmployeeEpiEnriched | null
}

export function ReturnEpiModal({ open, onClose, employeeId, epi }: Props) {
  const qc = useQueryClient()

  const mutation = useMutation({
    mutationFn: (values: FormValues) => returnEmployeeEpi(epi!.id, values.returnReason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.employeeEpis(employeeId) })
      onClose()
    },
  })

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { returnReason: 'REPLACED' },
  })

  if (!epi) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Registrar Devolução de EPI"
      subtitle={epi.epiName}
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="return-epi-form"
            disabled={mutation.isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint flex items-center gap-2 disabled:opacity-60 transition-colors"
          >
            {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <PackageX size={16} />}
            Confirmar Devolução
          </button>
        </>
      }
    >
      <form id="return-epi-form" onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
        <p className="text-body-md font-body-md text-on-surface-variant">
          Informe o motivo da devolução do EPI entregue em{' '}
          {new Date(epi.deliveryDate).toLocaleDateString('pt-BR')}.
        </p>
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Motivo <span className="text-error">*</span>
          </label>
          <select
            {...register('returnReason')}
            className="w-full h-10 px-3 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
          >
            {REASON_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          {errors.returnReason && (
            <p className="text-label-sm font-label-sm text-error mt-1">{errors.returnReason.message}</p>
          )}
        </div>
        {mutation.error && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {(mutation.error as Error).message || 'Erro ao registrar devolução.'}
          </div>
        )}
      </form>
    </Modal>
  )
}
