import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Package } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/ui/Modal'
import { assignEmployeeEpi, employeeKeys } from '@/modules/employees/services/employeeService'
import type { EpiCatalogueItem } from '@/modules/employees/types/employeeDetail.types'

const schema = z.object({
  epiId: z.string().uuid('Selecione um EPI'),
  deliveryDate: z.string().min(1, 'Data de entrega é obrigatória'),
  expirationDate: z.string().min(1, 'Data de validade é obrigatória'),
  notes: z.string().optional(),
}).refine((v) => !v.deliveryDate || !v.expirationDate || v.expirationDate >= v.deliveryDate, {
  message: 'Validade deve ser igual ou posterior à entrega',
  path: ['expirationDate'],
})

type FormValues = z.infer<typeof schema>

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="text-label-sm font-label-sm text-error mt-1">{msg}</p>
}

function inputClass(hasError: boolean) {
  return `w-full h-10 px-3 rounded-lg border text-body-md font-body-md text-on-surface bg-surface focus:outline-none transition-all ${
    hasError
      ? 'border-error focus:ring-1 focus:ring-error'
      : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary'
  }`
}

interface Props {
  open: boolean
  onClose: () => void
  employeeId: string
  employeeName: string
  epiCatalogue: EpiCatalogueItem[]
}

export function AssignEpiModal({ open, onClose, employeeId, employeeName, epiCatalogue }: Props) {
  const qc = useQueryClient()
  const today = new Date().toISOString().slice(0, 10)

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      assignEmployeeEpi({
        employeeId,
        epiId: values.epiId,
        deliveryDate: values.deliveryDate,
        expirationDate: values.expirationDate,
        notes: values.notes?.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.employeeEpis(employeeId) })
      onClose()
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { epiId: '', deliveryDate: today, expirationDate: '', notes: '' },
  })

  const handleClose = () => {
    reset({ epiId: '', deliveryDate: today, expirationDate: '', notes: '' })
    onClose()
  }

  const activeEpis = epiCatalogue.filter((e) => e.active)

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar Entrega de EPI"
      subtitle={`Entrega para ${employeeName}`}
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            disabled={mutation.isPending}
            className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="assign-epi-form"
            disabled={mutation.isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint flex items-center gap-2 disabled:opacity-60 transition-colors"
          >
            {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Package size={16} />}
            Registrar Entrega
          </button>
        </>
      }
    >
      <form
        id="assign-epi-form"
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-5"
      >
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            EPI <span className="text-error">*</span>
          </label>
          <select {...register('epiId')} className={`${inputClass(!!errors.epiId)} cursor-pointer`}>
            <option value="">Selecione o EPI</option>
            {activeEpis.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}{e.caNumber ? ` (CA ${e.caNumber})` : ''}
              </option>
            ))}
          </select>
          <FieldError msg={errors.epiId?.message} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Data de Entrega <span className="text-error">*</span>
            </label>
            <input type="date" {...register('deliveryDate')} className={inputClass(!!errors.deliveryDate)} />
            <FieldError msg={errors.deliveryDate?.message} />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Validade <span className="text-error">*</span>
            </label>
            <input type="date" {...register('expirationDate')} className={inputClass(!!errors.expirationDate)} />
            <FieldError msg={errors.expirationDate?.message} />
          </div>
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">Observações</label>
          <textarea
            {...register('notes')}
            rows={3}
            placeholder="Observações sobre a entrega..."
            className="w-full px-3 py-2 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
          />
        </div>

        {mutation.error && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {(mutation.error as Error).message || 'Erro ao registrar entrega de EPI.'}
          </div>
        )}
      </form>
    </Modal>
  )
}
