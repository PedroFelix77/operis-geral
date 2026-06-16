import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, GraduationCap } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/ui/Modal'
import { employeeKeys, registerEmployeeTraining } from '@/modules/employees/services/employeeService'
import type { TrainingCatalogueItem } from '@/modules/employees/types/employeeDetail.types'

const schema = z.object({
  trainingId: z.string().uuid('Selecione um treinamento'),
  completionDate: z.string().min(1, 'Data de conclusão é obrigatória'),
  expirationDate: z.string().min(1, 'Data de validade é obrigatória'),
  institution: z.string().optional(),
}).refine((v) => !v.completionDate || !v.expirationDate || v.expirationDate >= v.completionDate, {
  message: 'Validade deve ser igual ou posterior à conclusão',
  path: ['expirationDate'],
})

type FormValues = z.infer<typeof schema>

function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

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
  trainingCatalogue: TrainingCatalogueItem[]
}

export function RegisterEmployeeTrainingModal({
  open,
  onClose,
  employeeId,
  employeeName,
  trainingCatalogue,
}: Props) {
  const qc = useQueryClient()
  const today = new Date().toISOString().slice(0, 10)

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      registerEmployeeTraining({
        employeeId,
        trainingId: values.trainingId,
        completionDate: values.completionDate,
        expirationDate: values.expirationDate,
        institution: values.institution?.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.employeeTrainings(employeeId) })
      onClose()
    },
  })

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { trainingId: '', completionDate: today, expirationDate: '', institution: '' },
  })

  const trainingId = watch('trainingId')
  const completionDate = watch('completionDate')

  useEffect(() => {
    if (!trainingId || !completionDate) return
    const training = trainingCatalogue.find((t) => t.id === trainingId)
    if (training) {
      setValue('expirationDate', addDays(completionDate, training.validityDays ?? 365), { shouldValidate: true })
    }
  }, [trainingId, completionDate, trainingCatalogue, setValue])

  const handleClose = () => {
    reset({ trainingId: '', completionDate: today, expirationDate: '', institution: '' })
    onClose()
  }

  const activeTrainings = trainingCatalogue.filter((t) => t.active)

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar Treinamento"
      subtitle={`Conclusão de treinamento para ${employeeName}`}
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
            form="register-training-form"
            disabled={mutation.isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint flex items-center gap-2 disabled:opacity-60 transition-colors"
          >
            {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <GraduationCap size={16} />}
            Registrar
          </button>
        </>
      }
    >
      <form
        id="register-training-form"
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-5"
      >
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Treinamento <span className="text-error">*</span>
          </label>
          <select {...register('trainingId')} className={`${inputClass(!!errors.trainingId)} cursor-pointer`}>
            <option value="">Selecione o treinamento</option>
            {activeTrainings.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}{t.mandatory ? ' (Obrigatório)' : ''}
              </option>
            ))}
          </select>
          <FieldError msg={errors.trainingId?.message} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Conclusão <span className="text-error">*</span>
            </label>
            <input type="date" {...register('completionDate')} className={inputClass(!!errors.completionDate)} />
            <FieldError msg={errors.completionDate?.message} />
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
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">Instituição</label>
          <input
            {...register('institution')}
            placeholder="Ex: SENAI, empresa interna..."
            className={inputClass(false)}
          />
        </div>

        {mutation.error && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {(mutation.error as Error).message || 'Erro ao registrar treinamento.'}
          </div>
        )}
      </form>
    </Modal>
  )
}
