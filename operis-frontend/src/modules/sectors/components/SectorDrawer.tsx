import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Building2, Loader2, Info } from 'lucide-react'
import { useCreateSector, useUpdateSector } from '@/modules/sectors/hooks/useSectors'
import { cn } from '@/lib/utils'
import type { Sector } from '@/modules/employees/types/employee.types'

const schema = z.object({
  sectorName: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  description: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  sector?: Sector | null
}

export function SectorDrawer({ open, onClose, sector }: Props) {
  const isEdit = !!sector
  const create = useCreateSector(onClose)
  const update = useUpdateSector(onClose)

  const {
    register, handleSubmit, reset, formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { sectorName: '', description: '' },
  })

  useEffect(() => {
    if (open) {
      reset(isEdit
        ? { sectorName: sector.name, description: sector.description ?? '' }
        : { sectorName: '', description: '' },
      )
    }
  }, [open, isEdit, sector, reset])

  const isPending = create.isPending || update.isPending
  const apiError = create.error?.message || update.error?.message

  const onSubmit = (values: FormValues) => {
    const p = { sectorName: values.sectorName.trim(), description: values.description?.trim() || undefined }
    if (isEdit) update.mutate({ id: sector.id, ...p })
    else create.mutate(p)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/30 backdrop-blur-[2px] z-[60] transition-opacity duration-200',
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className={cn(
        'fixed top-0 right-0 h-full w-[400px] max-w-full bg-surface shadow-2xl z-[70] flex flex-col border-l border-outline-variant transition-transform duration-300 ease-in-out',
        open ? 'translate-x-0' : 'translate-x-full',
      )}>
        {/* Header */}
        <div className="px-6 py-5 border-b border-surface-variant flex items-center justify-between bg-surface">
          <h3 className="text-headline-md font-headline-md text-on-surface flex items-center gap-2 font-semibold">
            <Building2 size={20} className="text-primary" />
            {isEdit ? 'Editar Setor' : 'Novo Setor'}
          </h3>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-error hover:bg-surface-container p-1.5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <form id="sector-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-label-md font-label-md text-on-surface mb-2">
                Nome do Setor <span className="text-error">*</span>
              </label>
              <input
                {...register('sectorName')}
                placeholder="Ex: Manutenção Industrial"
                className={cn(
                  'w-full px-3 py-2.5 border rounded-lg text-body-md font-body-md text-on-surface bg-surface focus:ring-2 focus:outline-none transition-all placeholder:text-on-surface-variant/50',
                  errors.sectorName
                    ? 'border-error focus:ring-error/30'
                    : 'border-outline-variant focus:border-primary focus:ring-primary/20',
                )}
              />
              {errors.sectorName && (
                <p className="text-label-sm font-label-sm text-error mt-1">{errors.sectorName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-label-md font-label-md text-on-surface mb-2">Descrição</label>
              <textarea
                {...register('description')}
                rows={4}
                placeholder="Descreva as responsabilidades ou a área de atuação deste setor..."
                className="w-full px-3 py-2.5 border border-outline-variant rounded-lg text-body-md font-body-md text-on-surface bg-surface focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all resize-none placeholder:text-on-surface-variant/50"
              />
            </div>

            <div className="bg-surface-container-low p-4 rounded-xl border border-surface-variant">
              <div className="flex items-start gap-3">
                <Info size={18} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-label-md font-label-md text-on-surface">Configuração Inicial</p>
                  <p className="text-body-md font-body-md text-on-surface-variant text-sm mt-1">
                    {isEdit
                      ? 'Atualize o nome ou a descrição do setor. Colaboradores e cargos vinculados não serão afetados.'
                      : 'O setor será criado como "Ativo" por padrão. Você poderá gerenciar os colaboradores vinculados posteriormente.'}
                  </p>
                </div>
              </div>
            </div>

            {apiError && (
              <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
                {apiError}
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-surface-variant bg-surface flex items-center justify-end gap-3">
          <button
            type="button" onClick={onClose} disabled={isPending}
            className="px-5 py-2 rounded-lg text-label-md font-label-md text-primary border border-outline-variant hover:bg-surface-container transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit" form="sector-form" disabled={isPending}
            className="px-5 py-2 rounded-lg text-label-md font-label-md bg-primary text-on-primary hover:bg-surface-tint shadow-sm transition-all active:scale-95 flex items-center gap-2 disabled:opacity-60"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <Building2 size={16} />}
            {isEdit ? 'Salvar Alterações' : 'Salvar Setor'}
          </button>
        </div>
      </aside>
    </>
  )
}
