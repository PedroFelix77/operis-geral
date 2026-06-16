import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ShieldCheck, Send, CheckCircle2, RefreshCw, Lock, Loader2, HardHat } from 'lucide-react'
import { usePublicEpis, useSubmitPublicRequest } from '@/modules/epi-requests/hooks/useEpiRequests'
import { cn } from '@/lib/utils'

const schema = z.object({
  cpf: z.string().min(14, 'CPF inválido').max(14),
  epiId: z.string().min(1, 'Selecione o EPI'),
  reason: z.string().min(5, 'Descreva o motivo com mais detalhes'),
})
type FormValues = z.infer<typeof schema>

function maskCpf(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11)
  if (digits.length > 9) return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4')
  if (digits.length > 6) return digits.replace(/^(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3')
  if (digits.length > 3) return digits.replace(/^(\d{3})(\d{1,3})/, '$1.$2')
  return digits
}

export function EpiRequestPublicPage() {
  const { data: epis = [], isLoading: episLoading } = usePublicEpis()
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { cpf: '', epiId: '', reason: '' },
  })

  const submit = useSubmitPublicRequest(() => setSubmitted(true))

  const onSubmit = (values: FormValues) => {
    submit.mutate({
      cpf: values.cpf.replace(/\D/g, ''),
      epiId: values.epiId,
      reason: values.reason.trim(),
    })
  }

  const handleNewRequest = () => {
    reset()
    setSubmitted(false)
    submit.reset()
  }

  const cpfValue = watch('cpf')

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-surface via-surface to-primary/5">
      {/* Background accents */}
      <div className="fixed top-0 right-0 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-[480px] relative z-10">
        <div className="bg-surface rounded-2xl border border-outline-variant shadow-[0_12px_32px_rgba(0,0,0,0.08)] overflow-hidden">
          {/* Top accent bar */}
          <div className="h-1.5 w-full bg-primary-container" />

          <div className="p-8 sm:p-10">
            {/* Header */}
            <header className="flex flex-col items-center text-center mb-8">
              <div className="w-14 h-14 bg-surface-container rounded-full flex items-center justify-center mb-4 ring-4 ring-surface-container-low">
                <ShieldCheck size={28} className="text-primary" />
              </div>
              <h1 className="text-headline-lg font-headline-lg text-on-surface mb-2 tracking-tight">Operis</h1>
              <p className="text-body-md font-body-md text-on-surface-variant max-w-[280px]">
                Portal Público de Requisição de Equipamentos de Proteção Individual
              </p>
            </header>

            {/* Success state */}
            {submitted ? (
              <div className="flex flex-col items-center text-center py-6 space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={32} className="text-primary" />
                </div>
                <h3 className="text-headline-md font-headline-md text-on-surface">Solicitação Recebida</h3>
                <p className="text-body-md font-body-md text-on-surface-variant max-w-sm">
                  Sua requisição foi encaminhada para a equipe de Segurança do Trabalho. Você será notificado em breve.
                </p>
                <button
                  onClick={handleNewRequest}
                  className="flex items-center gap-1.5 text-primary text-label-md font-label-md hover:underline mt-2"
                >
                  <RefreshCw size={14} /> Nova Solicitação
                </button>
              </div>
            ) : (
              /* Form */
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                {/* CPF */}
                <div className="space-y-1.5">
                  <label className="block text-label-md font-label-md text-on-surface">CPF do Colaborador</label>
                  <div className="relative group">
                    <HardHat size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors" />
                    <input
                      type="text"
                      value={cpfValue}
                      onChange={(e) => setValue('cpf', maskCpf(e.target.value), { shouldValidate: true })}
                      placeholder="000.000.000-00"
                      maxLength={14}
                      className={cn(
                        'w-full pl-11 pr-4 py-3 bg-surface border rounded-lg text-body-md font-body-md text-on-surface placeholder:text-outline focus:outline-none transition-all',
                        errors.cpf
                          ? 'border-error focus:ring-1 focus:ring-error'
                          : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary',
                      )}
                    />
                  </div>
                  {errors.cpf && <p className="text-label-sm font-label-sm text-error">{errors.cpf.message}</p>}
                </div>

                {/* EPI select */}
                <div className="space-y-1.5">
                  <label className="block text-label-md font-label-md text-on-surface">EPI Solicitado</label>
                  <div className="relative group">
                    <ShieldCheck size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline group-focus-within:text-primary transition-colors pointer-events-none" />
                    <select
                      {...register('epiId')}
                      disabled={episLoading}
                      className={cn(
                        'w-full pl-11 pr-10 py-3 bg-surface border rounded-lg text-body-md font-body-md text-on-surface appearance-none focus:outline-none transition-all cursor-pointer',
                        errors.epiId
                          ? 'border-error focus:ring-1 focus:ring-error'
                          : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary',
                      )}
                    >
                      <option value="">
                        {episLoading ? 'Carregando equipamentos...' : 'Selecione o equipamento...'}
                      </option>
                      {epis.map((epi) => (
                        <option key={epi.id} value={epi.id}>
                          {epi.name}{epi.caNumber ? ` — CA ${epi.caNumber}` : ''}
                        </option>
                      ))}
                    </select>
                    <svg className="absolute right-3.5 top-1/2 -translate-y-1/2 text-outline pointer-events-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6,9 12,15 18,9"/></svg>
                  </div>
                  {errors.epiId && <p className="text-label-sm font-label-sm text-error">{errors.epiId.message}</p>}
                </div>

                {/* Reason */}
                <div className="space-y-1.5">
                  <label className="block text-label-md font-label-md text-on-surface">Motivo da Solicitação</label>
                  <textarea
                    {...register('reason')}
                    rows={3}
                    placeholder="Descreva o motivo (ex: extravio, desgaste natural, nova atividade)..."
                    className={cn(
                      'w-full p-3.5 bg-surface border rounded-lg text-body-md font-body-md text-on-surface placeholder:text-outline focus:outline-none transition-all resize-none',
                      errors.reason
                        ? 'border-error focus:ring-1 focus:ring-error'
                        : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary',
                    )}
                  />
                  {errors.reason && <p className="text-label-sm font-label-sm text-error">{errors.reason.message}</p>}
                </div>

                {/* API error */}
                {submit.isError && (
                  <div className="bg-error-container text-on-error-container rounded-lg px-4 py-3 text-label-md font-label-md">
                    {(submit.error as Error)?.message ?? 'Erro ao enviar solicitação. Verifique os dados e tente novamente.'}
                  </div>
                )}

                {/* Submit */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submit.isPending}
                    className="w-full h-12 bg-primary-container hover:bg-primary text-on-primary rounded-lg font-label-md text-label-md flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98] group disabled:opacity-70"
                  >
                    {submit.isPending ? (
                      <><Loader2 size={18} className="animate-spin" /> Processando...</>
                    ) : (
                      <><span>Enviar Solicitação</span><Send size={16} className="group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Footer */}
          <div className="bg-surface-container px-8 py-4 border-t border-outline-variant flex items-center justify-center gap-2 text-on-surface-variant">
            <Lock size={14} />
            <span className="text-label-sm font-label-sm">Ambiente Seguro • Operis SST</span>
          </div>
        </div>
      </div>
    </div>
  )
}
