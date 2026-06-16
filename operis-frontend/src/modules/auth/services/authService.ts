import { iamClient } from '@/lib/httpClient'
import { jwtDecode } from 'jwt-decode'
import { useAuthStore } from '@/store/authStore'

interface LoginResponse {
  token: string
  type: string
  email: string
}

interface JwtPayload {
  userId: string
  email: string
  profile: 'ADMINISTRATOR' | 'MANAGER' | 'TECHNICIAN'
  name: string
}

export async function login(email: string, password: string) {
  const { data } = await iamClient.post<LoginResponse>('/auth/login', {
    email,
    password,
  })

  const decoded = jwtDecode<JwtPayload>(data.token)

  useAuthStore.getState().setAuth(data.token, {
    userId: decoded.userId,
    email: decoded.email,
    profile: decoded.profile,
    name: decoded.name,
  })

  return decoded
}
