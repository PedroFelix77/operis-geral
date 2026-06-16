import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, Pencil } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/ui/Modal'
import { employeeKeys, updateEmployee } from '@/modules/employees/services/employeeService'
import type { Employee, Position, Sector } from '@/modules/employees/types/employee.types'

const schema = z.object({
  name: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  registrationNumber: z.string().optional(),
  sectorId: z.string().min(1, 'Setor é obrigatório'),
  positionId: z.string().min(1, 'Cargo é obrigatório'),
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
  employee: Employee
  sectors: Sector[]
  positions: Position[]
}

export function EmployeeEditModal({ open, onClose, employee, sectors, positions }: Props) {
  const qc = useQueryClient()

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      updateEmployee(employee.id, {
        name: values.name.trim(),
        sectorId: values.sectorId,
        positionId: values.positionId,
        registrationNumber: values.registrationNumber?.trim() || undefined,
      }),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: employeeKeys.list() })
      qc.invalidateQueries({ queryKey: employeeKeys.detail(updated.id) })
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
      name: '',
      registrationNumber: '',
      sectorId: '',
      positionId: '',
    },
  })

  useEffect(() => {
    if (!open) return
    reset({
      name: employee.name,
      registrationNumber: employee.registrationNumber ?? '',
      sectorId: employee.sectorId,
      positionId: employee.positionId,
    })
  }, [open, employee, reset])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Editar Colaborador"
      subtitle="Atualize setor, cargo e dados cadastrais."
      maxWidth="max-w-xl"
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
            form="employee-edit-form"
            disabled={mutation.isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint flex items-center gap-2 disabled:opacity-60 transition-colors"
          >
            {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <Pencil size={16} />}
            Salvar Alterações
          </button>
        </>
      }
    >
      <form id="employee-edit-form" onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-5">
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Nome Completo <span className="text-error">*</span>
          </label>
          <input {...register('name')} className={inputClass(!!errors.name)} />
          <FieldError msg={errors.name?.message} />
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">CPF</label>
          <input value={employee.cpf} disabled className={`${inputClass(false)} opacity-70 cursor-not-allowed`} />
          <p className="text-label-sm font-label-sm text-on-surface-variant mt-1">CPF não pode ser alterado.</p>
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">Matrícula</label>
          <input {...register('registrationNumber')} placeholder="Ex: 10452" className={inputClass(false)} />
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Setor <span className="text-error">*</span>
          </label>
          <select {...register('sectorId')} className={`${inputClass(!!errors.sectorId)} cursor-pointer`}>
            <option value="">Selecione o setor</option>
            {sectors.filter((s) => s.active || s.id === employee.sectorId).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <FieldError msg={errors.sectorId?.message} />
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Cargo <span className="text-error">*</span>
          </label>
          <select {...register('positionId')} className={`${inputClass(!!errors.positionId)} cursor-pointer`}>
            <option value="">Selecione o cargo</option>
            {positions.filter((p) => p.active || p.id === employee.positionId).map((p) => (
              <option key={p.id} value={p.id}>{p.positionName}</option>
            ))}
          </select>
          <FieldError msg={errors.positionId?.message} />
        </div>

        {mutation.error && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {(mutation.error as Error).message || 'Erro ao atualizar colaborador.'}
          </div>
        )}
      </form>
    </Modal>
  )
}
