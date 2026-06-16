import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, ShieldCheck, ArrowRight, Mail, Lock } from 'lucide-react'
import { loginSchema, type LoginFormData } from '@/modules/auth/schemas/loginSchema'
import { login } from '@/modules/auth/services/authService'
import { cn } from '@/lib/utils'

const OAUTH_ERRORS: Record<string, string> = {
  email_not_registered: 'Este e-mail Google não está cadastrado no sistema. Peça a um administrador para criar seu usuário.',
  user_inactive: 'Usuário inativo. Entre em contato com o administrador.',
  oauth_email_missing: 'O Google não retornou o e-mail. Tente novamente.',
  oauth_token_missing: 'Token de autenticação ausente.',
  oauth_token_invalid: 'Token de autenticação inválido.',
}

const IAM_URL = import.meta.env.VITE_IAM_URL ?? 'http://localhost:8081'

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const oauthError = searchParams.get('error')
    if (oauthError) {
      setError(OAUTH_ERRORS[oauthError] ?? 'Falha na autenticação com Google.')
    }
  }, [searchParams])

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  async function onSubmit(data: LoginFormData) {
    setIsLoading(true)
    setError(null)
    try {
      await login(data.email, data.password)
      navigate('/')
    } catch {
      setError('Email ou senha incorretos.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="fixed top-0 right-0 w-1/2 h-full bg-gradient-to-bl from-primary/5 to-transparent pointer-events-none -z-10" />
      <div className="fixed bottom-0 left-0 w-1/3 h-1/3 bg-gradient-to-tr from-primary-container/10 to-transparent pointer-events-none -z-10 rounded-tr-full" />

      <main className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant p-8 md:p-10 flex flex-col relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary-container" />

        <div className="flex flex-col items-center justify-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center mb-4 shadow-sm">
            <ShieldCheck className="text-on-primary w-8 h-8" />
          </div>
          <h1 className="font-display text-3xl font-bold text-primary tracking-tight">
            Operis
          </h1>
          <p className="text-sm text-on-surface-variant mt-1 text-center">
            Gestão de Segurança do Trabalho
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-on-surface">
              Email Corporativo
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-4 h-4" />
              <input
                id="email"
                type="email"
                placeholder="nome@empresa.com.br"
                {...register('email')}
                className={cn(
                  'w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none transition-colors',
                  errors.email
                    ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
                    : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary'
                )}
              />
            </div>
            {errors.email && (
              <span className="text-xs text-error">{errors.email.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-on-surface">
              Senha
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-4 h-4" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                className={cn(
                  'w-full pl-10 pr-10 py-2.5 rounded-lg border text-sm outline-none transition-colors',
                  errors.password
                    ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
                    : 'border-outline-variant focus:border-primary focus:ring-1 focus:ring-primary'
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <span className="text-xs text-error">{errors.password.message}</span>
            )}
          </div>

          {error && (
            <div className="bg-error-container border border-error/20 rounded-lg px-4 py-3 text-sm text-on-error-container">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={cn(
              'w-full bg-primary text-on-primary font-semibold py-3 rounded-lg transition-colors shadow-sm mt-1 flex items-center justify-center gap-2 text-sm',
              isLoading
                ? 'opacity-70 cursor-not-allowed'
                : 'hover:bg-primary-container'
            )}
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="relative flex items-center py-6">
          <div className="flex-grow border-t border-outline-variant" />
          <span className="flex-shrink-0 mx-4 text-xs text-outline uppercase tracking-wider">ou</span>
          <div className="flex-grow border-t border-outline-variant" />
        </div>

        <button
          type="button"
          onClick={() => { window.location.href = `${IAM_URL}/oauth2/authorization/google` }}
          className="w-full border border-primary text-primary font-semibold py-3 rounded-lg hover:bg-primary/5 transition-colors flex items-center justify-center gap-3 text-sm"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M17.64 9.20455C17.64 8.56636 17.5827 7.95273 17.4764 7.36364H9V10.845H13.8436C13.635 11.97 13.0009 12.9232 12.0477 13.5614V15.8195H14.9564C16.6582 14.2527 17.64 11.9455 17.64 9.20455Z" fill="#4285F4" />
            <path d="M9 18C11.43 18 13.4673 17.1941 14.9564 15.8195L12.0477 13.5614C11.2418 14.1014 10.2109 14.4205 9 14.4205C6.65591 14.4205 4.67182 12.8373 3.96409 10.71H0.957275V13.0418C2.43818 15.9832 5.48182 18 9 18Z" fill="#34A853" />
            <path d="M3.96409 10.71C3.78409 10.17 3.68182 9.59318 3.68182 9C3.68182 8.40682 3.78409 7.83 3.96409 7.29V4.95818H0.957275C0.347727 6.17318 0 7.54773 0 9C0 10.4523 0.347727 11.8268 0.957275 13.0418L3.96409 10.71Z" fill="#FBBC05" />
            <path d="M9 3.57955C10.3214 3.57955 11.5077 4.03364 12.4405 4.92545L15.0218 2.34409C13.4632 0.891818 11.4259 0 9 0C5.48182 0 2.43818 2.01682 0.957275 4.95818L3.96409 7.29C4.67182 5.16273 6.65591 3.57955 9 3.57955Z" fill="#EA4335" />
          </svg>
          Entrar com Google
        </button>
      </main>
    </div>
  )
}
