import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, BadgeCheck } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useCreatePosition, useUpdatePosition } from '@/modules/positions/hooks/usePositions'
import { RISK_LEVEL_CONFIG } from '@/modules/positions/types/position.types'
import type { PositionItem, RiskLevel } from '@/modules/positions/types/position.types'

const schema = z.object({
  positionName: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  description: z.string().optional(),
  riskLevel: z.enum(['NORMAL', 'HIGH', 'CRITICAL']),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  position?: PositionItem | null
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

const RISK_OPTIONS: { value: RiskLevel; label: string; desc: string }[] = [
  { value: 'NORMAL', label: 'Normal', desc: 'Trabalho de escritório ou baixo risco operacional' },
  { value: 'HIGH', label: 'Alto', desc: 'Exposição moderada a agentes físicos ou químicos' },
  { value: 'CRITICAL', label: 'Crítico', desc: 'Alto risco de acidente ou doença ocupacional grave' },
]

export function PositionFormModal({ open, onClose, position }: Props) {
  const isEdit = !!position
  const createMutation = useCreatePosition(onClose)
  const updateMutation = useUpdatePosition(onClose)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { positionName: '', description: '', riskLevel: 'NORMAL' },
  })

  useEffect(() => {
    if (open) {
      reset(
        isEdit
          ? {
              positionName: position.positionName,
              description: position.description ?? '',
              riskLevel: position.riskLevel,
            }
          : { positionName: '', description: '', riskLevel: 'NORMAL' },
      )
    }
  }, [open, isEdit, position, reset])

  const selectedRisk = watch('riskLevel')

  const onSubmit = (values: FormValues) => {
    const payload = {
      positionName: values.positionName.trim(),
      description: values.description?.trim() || undefined,
      riskLevel: values.riskLevel,
    }
    if (isEdit) {
      updateMutation.mutate({ id: position.id, ...payload })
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
      title={isEdit ? 'Editar Cargo' : 'Novo Cargo'}
      subtitle={isEdit ? `Editando: ${position.positionName}` : 'Cadastre um novo cargo na estrutura organizacional.'}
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
            form="position-form"
            disabled={isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint transition-colors flex items-center gap-2 disabled:opacity-60"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <BadgeCheck size={16} />}
            {isEdit ? 'Salvar Alterações' : 'Criar Cargo'}
          </button>
        </>
      }
    >
      <form id="position-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Nome do Cargo <span className="text-error">*</span>
          </label>
          <input
            {...register('positionName')}
            placeholder="Ex: Operador de Máquinas Pesadas"
            className={inputClass(!!errors.positionName)}
          />
          <FieldError msg={errors.positionName?.message} />
        </div>

        {/* Description */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Descrição / Departamento
          </label>
          <textarea
            {...register('description')}
            rows={2}
            placeholder="Ex: Produção / Chão de Fábrica — responsável pela operação de empilhadeiras e pontes rolantes."
            className="w-full px-3 py-2 rounded-lg border border-outline-variant text-body-md font-body-md text-on-surface bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none transition-all"
          />
        </div>

        {/* Risk Level */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-2">
            Nível de Risco <span className="text-error">*</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {RISK_OPTIONS.map((opt) => {
              const cfg = RISK_LEVEL_CONFIG[opt.value]
              const isSelected = selectedRisk === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue('riskLevel', opt.value, { shouldValidate: true })}
                  className={`rounded-lg border-2 p-3 text-left transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant hover:border-primary/40 hover:bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                    <span className={`text-label-md font-label-md font-semibold ${isSelected ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                      {opt.label}
                    </span>
                  </div>
                  <p className="text-label-sm font-label-sm text-on-surface-variant leading-tight">{opt.desc}</p>
                </button>
              )
            })}
          </div>
          <FieldError msg={errors.riskLevel?.message} />
          {/* Hidden input for form validation */}
          <input type="hidden" {...register('riskLevel')} />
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
