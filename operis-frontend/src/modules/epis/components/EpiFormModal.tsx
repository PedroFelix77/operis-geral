import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useCreateEpi, useUpdateEpi } from '@/modules/epis/hooks/useEpis'
import type { EpiItem } from '@/modules/epis/types/epi.types'

const schema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  caNumber: z.string().optional(),
  description: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  epi?: EpiItem | null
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

export function EpiFormModal({ open, onClose, epi }: Props) {
  const isEdit = !!epi
  const createMutation = useCreateEpi(onClose)
  const updateMutation = useUpdateEpi(onClose)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', caNumber: '', description: '' },
  })

  useEffect(() => {
    if (open) {
      reset(
        isEdit
          ? { name: epi.name, caNumber: epi.caNumber ?? '', description: epi.description ?? '' }
          : { name: '', caNumber: '', description: '' },
      )
    }
  }, [open, isEdit, epi, reset])

  const onSubmit = (values: FormValues) => {
    const payload = {
      name: values.name.trim(),
      caNumber: values.caNumber?.trim() || undefined,
      description: values.description?.trim() || undefined,
    }
    if (isEdit) {
      updateMutation.mutate({ id: epi.id, ...payload })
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
      title={isEdit ? 'Editar EPI' : 'Novo EPI'}
      subtitle={isEdit ? `Editando: ${epi.name}` : 'Cadastre um novo equipamento no catálogo.'}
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
            form="epi-form"
            disabled={isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint transition-colors flex items-center gap-2 disabled:opacity-60"
          >
            {isPending && <Loader2 size={16} className="animate-spin" />}
            {isEdit ? 'Salvar Alterações' : 'Cadastrar EPI'}
          </button>
        </>
      }
    >
      <form id="epi-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Nome do EPI <span className="text-error">*</span>
          </label>
          <input
            {...register('name')}
            placeholder="Ex: Capacete de Segurança Classe B"
            className={inputClass(!!errors.name)}
          />
          <FieldError msg={errors.name?.message} />
        </div>

        {/* CA */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Número de Certificado de Aprovação (CA)
          </label>
          <input
            {...register('caNumber')}
            placeholder="Ex: 31469"
            className={inputClass(false)}
          />
          <p className="text-label-sm font-label-sm text-on-surface-variant mt-1">
            Número emitido pelo Ministério do Trabalho.
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Descrição / Categoria
          </label>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Ex: Proteção da cabeça contra impactos e quedas de objetos. Fabricante: MSA"
            className={`w-full px-3 py-2 rounded-lg border text-body-md font-body-md text-on-surface bg-surface focus:outline-none resize-none transition-all ${
              'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary'
            }`}
          />
        </div>

        {/* API error */}
        {apiError && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {apiError}
          </div>
        )}
      </form>
    </Modal>
  )
}
