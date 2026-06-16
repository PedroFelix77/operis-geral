import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, UserPlus } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Modal } from '@/components/ui/Modal'
import { createEmployee } from '@/modules/employees/services/employeeService'
import { employeeKeys } from '@/modules/employees/services/employeeService'
import { useQueries } from '@tanstack/react-query'
import { fetchSectors, fetchPositions } from '@/modules/employees/services/employeeService'

// ─── Validation schema ─────────────────────────────────────────────────────────
const schema = z.object({
  name: z.string().min(2, 'Nome deve ter ao menos 2 caracteres'),
  cpf: z
    .string()
    .min(11, 'CPF inválido')
    .transform((v) => v.replace(/\D/g, ''))
    .refine((v) => v.length === 11, 'CPF deve ter 11 dígitos'),
  registrationNumber: z.string().optional(),
  admissionDate: z.string().min(1, 'Data de admissão é obrigatória'),
  sectorId: z.string().min(1, 'Setor é obrigatório'),
  positionId: z.string().min(1, 'Cargo é obrigatório'),
})

type FormValues = z.infer<typeof schema>

// ─── CPF mask ─────────────────────────────────────────────────────────────────
function applyCpfMask(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}

// ─── Sub-components ───────────────────────────────────────────────────────────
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
}

export function EmployeeFormModal({ open, onClose }: Props) {
  const qc = useQueryClient()

  const [sectorsQ, positionsQ] = useQueries({
    queries: [
      { queryKey: employeeKeys.sectors(), queryFn: fetchSectors, staleTime: 5 * 60 * 1000 },
      { queryKey: employeeKeys.positions(), queryFn: fetchPositions, staleTime: 5 * 60 * 1000 },
    ],
  })
  const sectors = sectorsQ.data ?? []
  const positions = positionsQ.data ?? []

  const mutation = useMutation({
    mutationFn: createEmployee,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.list() })
      onClose()
    },
  })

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
      cpf: '',
      registrationNumber: '',
      admissionDate: '',
      sectorId: '',
      positionId: '',
    },
  })

  useEffect(() => {
    if (open) reset()
  }, [open, reset])

  const cpfValue = watch('cpf')

  const onSubmit = (values: FormValues) => {
    mutation.mutate({
      name: values.name.trim(),
      cpf: values.cpf.replace(/\D/g, ''),
      registrationNumber: values.registrationNumber?.trim() || undefined,
      admissionDate: values.admissionDate,
      sectorId: values.sectorId,
      positionId: values.positionId,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Novo Colaborador"
      subtitle="Preencha os dados para cadastrar um novo colaborador."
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
            form="employee-form"
            disabled={mutation.isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint transition-colors flex items-center gap-2 disabled:opacity-60"
          >
            {mutation.isPending ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
            Cadastrar Colaborador
          </button>
        </>
      }
    >
      <form id="employee-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Nome Completo <span className="text-error">*</span>
          </label>
          <input
            {...register('name')}
            placeholder="Ex: João da Silva"
            className={inputClass(!!errors.name)}
          />
          <FieldError msg={errors.name?.message} />
        </div>

        {/* CPF */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            CPF <span className="text-error">*</span>
          </label>
          <input
            value={cpfValue}
            onChange={(e) => setValue('cpf', applyCpfMask(e.target.value), { shouldValidate: true })}
            placeholder="000.000.000-00"
            maxLength={14}
            className={inputClass(!!errors.cpf)}
          />
          <FieldError msg={errors.cpf?.message} />
        </div>

        {/* Grid: admission date + registration */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Data de Admissão <span className="text-error">*</span>
            </label>
            <input
              type="date"
              {...register('admissionDate')}
              className={inputClass(!!errors.admissionDate)}
            />
            <FieldError msg={errors.admissionDate?.message} />
          </div>
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Matrícula
            </label>
            <input
              {...register('registrationNumber')}
              placeholder="Ex: 10452"
              className={inputClass(false)}
            />
          </div>
        </div>

        {/* Sector */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Setor <span className="text-error">*</span>
          </label>
          <select
            {...register('sectorId')}
            disabled={sectorsQ.isLoading}
            className={`${inputClass(!!errors.sectorId)} cursor-pointer`}
          >
            <option value="">
              {sectorsQ.isLoading ? 'Carregando setores...' : 'Selecione o setor'}
            </option>
            {sectors.filter((s) => s.active).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <FieldError msg={errors.sectorId?.message} />
        </div>

        {/* Position */}
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Cargo <span className="text-error">*</span>
          </label>
          <select
            {...register('positionId')}
            disabled={positionsQ.isLoading}
            className={`${inputClass(!!errors.positionId)} cursor-pointer`}
          >
            <option value="">
              {positionsQ.isLoading ? 'Carregando cargos...' : 'Selecione o cargo'}
            </option>
            {positions.filter((p) => p.active).map((p) => (
              <option key={p.id} value={p.id}>{p.positionName}</option>
            ))}
          </select>
          <FieldError msg={errors.positionId?.message} />
        </div>

        {/* API error */}
        {mutation.error && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {mutation.error.message || 'Erro ao cadastrar colaborador.'}
          </div>
        )}
      </form>
    </Modal>
  )
}
