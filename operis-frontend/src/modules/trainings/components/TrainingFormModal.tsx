import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, GraduationCap } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useCreateTraining, useUpdateTraining } from '@/modules/trainings/hooks/useTrainings'
import { cn } from '@/lib/utils'
import type { TrainingItem } from '@/modules/trainings/types/training.types'

// Raw string form values — HTML inputs always yield strings
const schema = z.object({
  name: z.string().min(3, 'Nome deve ter ao menos 3 caracteres'),
  description: z.string().optional(),
  workload: z.string().optional().refine(
    (v) => !v || (parseInt(v, 10) > 0),
    'Carga horária deve ser positiva',
  ),
  validityDays: z.string().min(1, 'Validade é obrigatória').refine(
    (v) => !isNaN(parseInt(v, 10)) && parseInt(v, 10) > 0,
    'Validade deve ser maior que zero',
  ),
  mandatory: z.boolean(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  training?: TrainingItem | null
}

const VALIDITY_PRESETS = [
  { label: '6 meses', value: '180' },
  { label: '1 ano', value: '365' },
  { label: '2 anos', value: '730' },
  { label: '5 anos', value: '1825' },
  { label: 'Indeterminado', value: '36500' },
]

function inputClass(err?: boolean) {
  return cn(
    'w-full h-10 px-3 rounded-lg border text-body-md font-body-md text-on-surface bg-surface focus:outline-none transition-all',
    err
      ? 'border-error focus:ring-1 focus:ring-error'
      : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary',
  )
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="text-label-sm font-label-sm text-error mt-1">{msg}</p>
}

export function TrainingFormModal({ open, onClose, training }: Props) {
  const isEdit = !!training
  const create = useCreateTraining(onClose)
  const update = useUpdateTraining(onClose)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      workload: '',
      validityDays: '365',
      mandatory: false,
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        isEdit
          ? {
              name: training.name,
              description: training.description ?? '',
              workload: training.workload?.toString() ?? '',
              validityDays: training.validityDays.toString(),
              mandatory: training.mandatory,
            }
          : {
              name: '',
              description: '',
              workload: '',
              validityDays: '365',
              mandatory: false,
            },
      )
    }
  }, [open, isEdit, training, reset])

  const mandatory = watch('mandatory')
  const validityDays = watch('validityDays')
  const isPending = create.isPending || update.isPending
  const apiError = create.error?.message || update.error?.message

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name.trim(),
      description: values.description?.trim() || undefined,
      workload: values.workload ? parseInt(values.workload, 10) : null,
      validityDays: parseInt(values.validityDays, 10),
      mandatory: values.mandatory,
    }
    if (isEdit) {
      update.mutate({ id: training.id, ...payload })
    } else {
      create.mutate(payload)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Editar Treinamento' : 'Novo Treinamento'}
      subtitle="Dados do treinamento para o catálogo normativo."
      maxWidth="max-w-xl"
      footer={
        <>
          <button
            type="button" onClick={onClose} disabled={isPending}
            className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit" form="training-form" disabled={isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint flex items-center gap-2 disabled:opacity-60 transition-colors"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <GraduationCap size={16} />}
            {isEdit ? 'Salvar Alterações' : 'Cadastrar Treinamento'}
          </button>
        </>
      }
    >
      <form id="training-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Nome do Treinamento <span className="text-error">*</span>
          </label>
          <input
            {...register('name')}
            placeholder="Ex: NR-35 Trabalho em Altura"
            className={inputClass(!!errors.name)}
          />
          <FieldError msg={errors.name?.message} />
        </div>

        {/* Description */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">Descrição / Objetivo</label>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Descreva o conteúdo, norma regulamentadora ou objetivo do treinamento..."
            className="w-full px-3 py-2 rounded-lg border border-outline-variant text-body-md font-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none transition-all"
          />
        </div>

        {/* Workload + Validity row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Carga Horária (h)
            </label>
            <input
              type="number"
              min={1}
              {...register('workload')}
              placeholder="Ex: 8"
              className={inputClass(!!errors.workload)}
            />
            <FieldError msg={errors.workload?.message?.toString()} />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Validade (dias) <span className="text-error">*</span>
            </label>
            <input
              type="number"
              min={1}
              {...register('validityDays')}
              placeholder="Ex: 365"
              className={inputClass(!!errors.validityDays)}
            />
            <FieldError msg={errors.validityDays?.message?.toString()} />
          </div>
        </div>

        {/* Validity presets */}
        <div>
          <p className="text-label-sm font-label-sm text-on-surface-variant mb-2">Atalhos de validade:</p>
          <div className="flex flex-wrap gap-2">
            {VALIDITY_PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setValue('validityDays', p.value, { shouldValidate: true })}
                className={cn(
                  'px-3 py-1 rounded-full text-label-sm font-label-sm border transition-colors',
                  validityDays === p.value
                    ? 'bg-primary text-on-primary border-primary'
                    : 'border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mandatory toggle */}
        <div className="flex items-center justify-between p-4 bg-surface-container-low rounded-xl border border-outline-variant">
          <div>
            <p className="text-body-md font-body-md text-on-surface font-medium">Treinamento Obrigatório</p>
            <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5">
              Obrigatório por norma regulamentadora ou política interna
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={mandatory}
            onClick={() => setValue('mandatory', !mandatory, { shouldValidate: true })}
            className={cn(
              'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none',
              mandatory ? 'bg-primary' : 'bg-surface-variant',
            )}
          >
            <span className={cn(
              'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200',
              mandatory ? 'translate-x-6' : 'translate-x-1',
            )} />
          </button>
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
