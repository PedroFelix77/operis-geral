import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

const BASE_URLS = {
  iam: import.meta.env.VITE_IAM_URL ?? 'http://localhost:8081',
  core: import.meta.env.VITE_CORE_URL ?? 'http://localhost:8082',
  audit: import.meta.env.VITE_AUDIT_URL ?? 'http://localhost:8083',
  dashboard: import.meta.env.VITE_DASHBOARD_URL ?? 'http://localhost:8084',
}

export const iamClient = axios.create({ baseURL: BASE_URLS.iam })
export const coreClient = axios.create({ baseURL: BASE_URLS.core })
export const auditClient = axios.create({ baseURL: BASE_URLS.audit })
export const dashboardClient = axios.create({ baseURL: BASE_URLS.dashboard })

/** No-auth client for public endpoints (/api/public/**) */
export const publicCoreClient = axios.create({ baseURL: BASE_URLS.core })

function withAuth(client: typeof iamClient) {
  client.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  })

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        useAuthStore.getState().clearAuth()
        window.location.href = '/login'
      }
      return Promise.reject(error)
    }
  )
}

withAuth(iamClient)
withAuth(coreClient)
withAuth(auditClient)
withAuth(dashboardClient)
