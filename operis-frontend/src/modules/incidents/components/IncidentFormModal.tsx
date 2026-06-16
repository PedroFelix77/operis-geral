import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, AlertTriangle } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useCreateIncident, useUpdateIncident } from '@/modules/incidents/hooks/useIncidents'
import { CLASSIFICATION_CONFIG } from '@/modules/incidents/types/incident.types'
import { cn } from '@/lib/utils'
import type { IncidentItem, IncidentClassification } from '@/modules/incidents/types/incident.types'
import type { Sector } from '@/modules/employees/types/employee.types'

const schema = z.object({
  sectorId: z.string().min(1, 'Setor é obrigatório'),
  title: z.string().min(3, 'Título deve ter ao menos 3 caracteres'),
  description: z.string().min(5, 'Descreva o incidente com mais detalhes'),
  classification: z.enum(['NEAR_MISS', 'ACCIDENT_WITHOUT_LEAVE', 'ACCIDENT_WITH_LEAVE', 'FATAL']),
  occurrenceDate: z.string().min(1, 'Data de ocorrência é obrigatória'),
  occurrenceTime: z.string().optional(),
  rootCause: z.string().optional(),
  correctiveMeasures: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  incident?: IncidentItem | null
  sectors: Sector[]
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

function textareaClass() {
  return 'w-full px-3 py-2 rounded-lg border border-outline-variant text-body-md font-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none transition-all'
}

const CLASS_OPTIONS: IncidentClassification[] = [
  'NEAR_MISS', 'ACCIDENT_WITHOUT_LEAVE', 'ACCIDENT_WITH_LEAVE', 'FATAL',
]

export function IncidentFormModal({ open, onClose, incident, sectors }: Props) {
  const isEdit = !!incident
  const createMutation = useCreateIncident(onClose)
  const updateMutation = useUpdateIncident(onClose)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      sectorId: '',
      title: '',
      description: '',
      classification: 'NEAR_MISS',
      occurrenceDate: '',
      occurrenceTime: '',
      rootCause: '',
      correctiveMeasures: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        isEdit
          ? {
              sectorId: incident.sectorId,
              title: incident.title,
              description: incident.description,
              classification: incident.classification,
              occurrenceDate: incident.occurrenceDate,
              occurrenceTime: incident.occurrenceTime ?? '',
              rootCause: incident.rootCause ?? '',
              correctiveMeasures: incident.correctiveMeasures ?? '',
            }
          : {
              sectorId: '',
              title: '',
              description: '',
              classification: 'NEAR_MISS',
              occurrenceDate: new Date().toISOString().slice(0, 10),
              occurrenceTime: '',
              rootCause: '',
              correctiveMeasures: '',
            },
      )
    }
  }, [open, isEdit, incident, reset])

  const selectedClass = watch('classification')

  const onSubmit = (values: FormValues) => {
    const payload = {
      sectorId: values.sectorId,
      title: values.title.trim(),
      description: values.description.trim(),
      classification: values.classification,
      occurrenceDate: values.occurrenceDate,
      occurrenceTime: values.occurrenceTime?.trim() || undefined,
      rootCause: values.rootCause?.trim() || undefined,
      correctiveMeasures: values.correctiveMeasures?.trim() || undefined,
    }
    if (isEdit) {
      updateMutation.mutate({ id: incident.id, ...payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  const isPending = createMutation.isPending || updateMutation.isPending
  const apiError = createMutation.error?.message || updateMutation.error?.message

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Editar Incidente' : 'Registrar Novo Incidente'}
      subtitle={isEdit ? `Editando: ${incident.title}` : 'Registre uma nova ocorrência de segurança do trabalho.'}
      maxWidth="max-w-2xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="incident-form"
            disabled={isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint transition-colors flex items-center gap-2 disabled:opacity-60"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <AlertTriangle size={16} />}
            {isEdit ? 'Salvar Alterações' : 'Registrar Incidente'}
          </button>
        </>
      }
    >
      <form id="incident-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Title + Sector row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Título <span className="text-error">*</span>
            </label>
            <input
              {...register('title')}
              placeholder="Ex: Queda de material no andaime"
              className={inputClass(!!errors.title)}
            />
            <FieldError msg={errors.title?.message} />
          </div>

          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Setor <span className="text-error">*</span>
            </label>
            <select
              {...register('sectorId')}
              className={`${inputClass(!!errors.sectorId)} cursor-pointer`}
            >
              <option value="">Selecione o setor</option>
              {sectors.filter((s) => s.active).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <FieldError msg={errors.sectorId?.message} />
          </div>

          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Data de Ocorrência <span className="text-error">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                {...register('occurrenceDate')}
                className={`flex-1 ${inputClass(!!errors.occurrenceDate)}`}
              />
              <input
                type="time"
                {...register('occurrenceTime')}
                className="w-28 h-10 px-3 rounded-lg border border-outline-variant text-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <FieldError msg={errors.occurrenceDate?.message} />
          </div>
        </div>

        {/* Classification cards */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-2">
            Classificação <span className="text-error">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            {CLASS_OPTIONS.map((cls) => {
              const cfg = CLASSIFICATION_CONFIG[cls]
              const isSelected = selectedClass === cls
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setValue('classification', cls, { shouldValidate: true })}
                  className={cn(
                    'rounded-lg border-2 p-3 text-left transition-all flex items-center gap-2',
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant hover:border-primary/40 hover:bg-surface-container-low',
                  )}
                >
                  <span className={cn('w-2 h-2 rounded-full shrink-0', cfg.dot)} />
                  <div>
                    <p className={cn('text-label-md font-label-md font-semibold', isSelected ? 'text-on-surface' : 'text-on-surface-variant')}>
                      {cfg.label}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
          <input type="hidden" {...register('classification')} />
        </div>

        {/* Description */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Descrição <span className="text-error">*</span>
          </label>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Descreva o que aconteceu, onde e como..."
            className={cn(textareaClass(), errors.description && 'border-error')}
          />
          <FieldError msg={errors.description?.message} />
        </div>

        {/* Root cause + corrective measures */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">Causa Raiz</label>
            <textarea
              {...register('rootCause')}
              rows={3}
              placeholder="Ex: Falta de treinamento, falha de equipamento..."
              className={textareaClass()}
            />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Medidas Corretivas
              <span className="text-on-surface-variant font-normal ml-1">(preenchido = Concluído)</span>
            </label>
            <textarea
              {...register('correctiveMeasures')}
              rows={3}
              placeholder="Ex: Instalação de grade de proteção, treinamento realizado..."
              className={textareaClass()}
            />
          </div>
        </div>

        {apiError && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {apiError}
          </div>
        )}
      </form>
    </Modal>
  )
}
