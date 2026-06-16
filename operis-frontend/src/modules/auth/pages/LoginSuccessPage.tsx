import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { useAuthStore } from '@/store/authStore'

interface JwtPayload {
  userId: string
  email: string
  profile: 'ADMINISTRATOR' | 'MANAGER' | 'TECHNICIAN'
  name: string
}

export function LoginSuccessPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      navigate('/login?error=oauth_token_missing', { replace: true })
      return
    }

    try {
      const decoded = jwtDecode<JwtPayload>(token)
      useAuthStore.getState().setAuth(token, {
        userId: decoded.userId,
        email: decoded.email,
        profile: decoded.profile,
        name: decoded.name,
      })
      navigate('/', { replace: true })
    } catch {
      navigate('/login?error=oauth_token_invalid', { replace: true })
    }
  }, [navigate, searchParams])

  return (
    <div className="min-h-screen flex items-center justify-center text-sm text-on-surface-variant">
      Autenticando...
    </div>
  )
}
