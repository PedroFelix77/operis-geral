import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, UserCog } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { useCreateUser, useUpdateUser } from '@/modules/users/hooks/useUsers'
import { PROFILE_OPTIONS } from '@/modules/users/types/user.types'
import { cn } from '@/lib/utils'
import type { UserItem, ProfileUser } from '@/modules/users/types/user.types'

function buildSchema(isEdit: boolean) {
  return z.object({
    name: z.string().min(3, 'Nome deve ter ao menos 3 caracteres'),
    email: z.string().email('E-mail inválido'),
    profile: z.enum(['ADMINISTRATOR', 'MANAGER', 'TECHNICIAN']),
    password: z.string().optional(),
  }).superRefine((val, ctx) => {
    if (!isEdit && (!val.password || val.password.length < 8)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['password'],
        message: 'Senha deve ter ao menos 8 caracteres',
      })
    }
  })
}

type FormValues = {
  name: string
  email: string
  profile: ProfileUser
  password?: string
}

interface Props {
  open: boolean
  onClose: () => void
  user?: UserItem | null
}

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

export function UserFormModal({ open, onClose, user }: Props) {
  const isEdit = !!user
  const create = useCreateUser(onClose)
  const update = useUpdateUser(onClose)
  const schema = useMemo(() => buildSchema(isEdit), [isEdit])

  const {
    register, handleSubmit, setValue, watch, reset, formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', profile: 'TECHNICIAN', password: '' },
  })

  useEffect(() => {
    if (open) {
      reset(isEdit
        ? { name: user.name, email: user.email, profile: user.profile, password: '' }
        : { name: '', email: '', profile: 'TECHNICIAN', password: '' },
      )
    }
  }, [open, isEdit, user, reset])

  const selectedProfile = watch('profile')
  const isPending = create.isPending || update.isPending
  const apiError = create.error?.message || update.error?.message

  const onSubmit = (values: FormValues) => {
    if (isEdit) {
      update.mutate({ id: user.id, name: values.name.trim(), email: values.email.trim(), profile: values.profile })
    } else {
      create.mutate({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password ?? '',
        profile: values.profile,
      })
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Editar Usuário' : 'Novo Usuário'}
      subtitle={isEdit ? `Editando ${user.name}` : 'Cadastre um novo operador do sistema.'}
      maxWidth="max-w-lg"
      footer={
        <>
          <button
            type="button" onClick={onClose} disabled={isPending}
            className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant text-label-md font-label-md hover:bg-surface-container transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit" form="user-form" disabled={isPending}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-label-md font-label-md hover:bg-surface-tint flex items-center gap-2 disabled:opacity-60 transition-colors"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <UserCog size={16} />}
            {isEdit ? 'Salvar Alterações' : 'Cadastrar Usuário'}
          </button>
        </>
      }
    >
      <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            Nome Completo <span className="text-error">*</span>
          </label>
          <input {...register('name')} placeholder="Ex: Maria Silva" className={inputClass(!!errors.name)} />
          <FieldError msg={errors.name?.message} />
        </div>

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-1.5">
            E-mail <span className="text-error">*</span>
          </label>
          <input {...register('email')} type="email" placeholder="usuario@operis.com" className={inputClass(!!errors.email)} />
          <FieldError msg={errors.email?.message} />
        </div>

        {!isEdit && (
          <div>
            <label className="block text-label-md font-label-md text-on-surface mb-1.5">
              Senha Inicial <span className="text-error">*</span>
            </label>
            <input {...register('password')} type="password" placeholder="Mínimo de 8 caracteres" className={inputClass(!!errors.password)} />
            <FieldError msg={errors.password?.message} />
          </div>
        )}

        <div>
          <label className="block text-label-md font-label-md text-on-surface mb-2">
            Perfil de Acesso <span className="text-error">*</span>
          </label>
          <div className="space-y-2">
            {PROFILE_OPTIONS.map((opt) => {
              const isSelected = selectedProfile === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setValue('profile', opt.value, { shouldValidate: true })}
                  className={cn(
                    'w-full rounded-lg border-2 p-3 text-left transition-all flex items-start gap-3',
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-outline-variant hover:border-primary/40 hover:bg-surface-container-low',
                  )}
                >
                  <span className={cn(
                    'w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 flex items-center justify-center',
                    isSelected ? 'border-primary' : 'border-outline',
                  )}>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-primary" />}
                  </span>
                  <div>
                    <p className={cn('text-label-md font-label-md font-semibold', isSelected ? 'text-on-surface' : 'text-on-surface-variant')}>
                      {opt.label}
                    </p>
                    <p className="text-label-sm font-label-sm text-on-surface-variant mt-0.5">{opt.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {isEdit && (
          <p className="text-label-sm font-label-sm text-on-surface-variant bg-surface-container-low rounded-lg px-3 py-2">
            A senha não pode ser alterada por aqui. O próprio usuário pode redefini-la em seu perfil.
          </p>
        )}

        {apiError && (
          <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
            {apiError}
          </div>
        )}
      </form>
    </Modal>
  )
}
