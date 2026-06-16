import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Stethoscope } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/ui/Modal'
import { employeeKeys, registerEmployeeExam } from '@/modules/employees/services/employeeService'
import { RESULT_OPTIONS, TYPE_OPTIONS } from '@/modules/exams/types/exam.types'
import { cn } from '@/lib/utils'

const schema = z.object({
  type: z.enum(['ADMISSION', 'PERIODIC', 'DISMISSAL', 'RETURN_TO_WORK', 'ROLE_CHANGE']),
  result: z.enum(['FIT', 'FIT_WITH_RESTRICTIONS', 'UNFIT']),
  completionDate: z.string().min(1, 'Data obrigatória'),
  expirationDate: z.string().min(1, 'Data obrigatória'),
  doctorName: z.string().optional(),
  doctorCrm: z.string().optional(),
  observations: z.string().optional(),
}).refine((v) => !v.completionDate || !v.expirationDate || v.expirationDate >= v.completionDate, {
  message: 'Vencimento deve ser após a realização',
  path: ['expirationDate'],
})

type FormValues = z.infer<typeof schema>

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="text-label-sm font-label-sm text-error mt-1">{msg}</p>
}

function inputClass(err?: boolean) {
  return cn(
    'w-full h-10 px-3 rounded-lg border text-body-md font-body-md text-on-surface bg-surface focus:outline-none transition-all',
    err ? 'border-error focus:ring-1 focus:ring-error' : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary',
  )
}

interface Props {
  open: boolean
  onClose: () => void
  employeeId: string
  employeeName: string
}

export function RegisterEmployeeExamModal({ open, onClose, employeeId, employeeName }: Props) {
  const qc = useQueryClient()
  const today = new Date().toISOString().slice(0, 10)

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      registerEmployeeExam({
        employeeId,
        type: values.type,
        result: values.result,
        completionDate: values.completionDate,
        expirationDate: values.expirationDate,
        doctorName: values.doctorName?.trim() || undefined,
        doctorCrm: values.doctorCrm?.trim() || undefined,
        observations: values.observations?.trim() || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.employeeExams(employeeId) })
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
    defaultValues: {
      type: 'PERIODIC',
      result: 'FIT',
      completionDate: today,
      expirationDate: '',
      doctorName: '',
      doctorCrm: '',
      observations: '',
    },
  })

  const handleClose = () => {
    reset({
      type: 'PERIODIC',
      result: 'FIT',
      completionDate: today,
      expirationDate: '',
      doctorName: '',
      doctorCrm: '',
      observations: '',
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar Exame Ocupacional"
      subtitle={`ASO para ${employeeName}`}
      maxWidth="max-w-2xl"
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
            form="register-exam-form"
            disabled={mutation.isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint flex items-center gap-2 disabled:opacity-60 transition-colors"
          >
            {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Stethoscope size={16} />}
            Registrar Exame
          </button>
        </>
      }
    >
      <form
        id="register-exam-form"
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Tipo de Exame <span className="text-error">*</span>
            </label>
            <select {...register('type')} className={inputClass(!!errors.type)}>
              {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Resultado <span className="text-error">*</span>
            </label>
            <select {...register('result')} className={inputClass(!!errors.result)}>
              {RESULT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Data de Realização <span className="text-error">*</span>
            </label>
            <input type="date" {...register('completionDate')} className={inputClass(!!errors.completionDate)} />
            <FieldError msg={errors.completionDate?.message} />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Data de Vencimento <span className="text-error">*</span>
            </label>
            <input type="date" {...register('expirationDate')} className={inputClass(!!errors.expirationDate)} />
            <FieldError msg={errors.expirationDate?.message} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">Médico Responsável</label>
            <input {...register('doctorName')} placeholder="Dr(a). Nome" className={inputClass()} />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">CRM</label>
            <input {...register('doctorCrm')} placeholder="Ex: 123456/SP" className={inputClass()} />
          </div>
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">Observações</label>
          <textarea
            {...register('observations')}
            rows={3}
            placeholder="Restrições, recomendações..."
            className={cn(inputClass(), 'h-auto py-2 resize-none')}
          />
        </div>

        {mutation.error && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {(mutation.error as Error).message || 'Erro ao registrar exame.'}
          </div>
        )}
      </form>
    </Modal>
  )
}
