/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_IAM_URL: string
  readonly VITE_CORE_URL: string
  readonly VITE_AUDIT_URL: string
  readonly VITE_DASHBOARD_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
