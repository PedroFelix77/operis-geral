export type ProfileUser = 'ADMINISTRATOR' | 'MANAGER' | 'TECHNICIAN'

export interface UserItem {
  id: string
  name: string
  email: string
  profile: ProfileUser
  active: boolean
}

export interface CreateUserPayload {
  name: string
  email: string
  password: string
  profile: ProfileUser
}

export interface UpdateUserPayload {
  id: string
  name: string
  email: string
  profile: ProfileUser
}

export type UserStatusFilter = 'all' | 'active' | 'inactive'
export type ProfileFilter = ProfileUser | 'all'

export const PROFILE_CONFIG: Record<ProfileUser, { label: string; classes: string }> = {
  ADMINISTRATOR: {
    label: 'Administrador',
    classes: 'bg-tertiary/10 text-tertiary border border-tertiary/20',
  },
  MANAGER: {
    label: 'Gerente',
    classes: 'bg-secondary/15 text-on-secondary-container border border-secondary/30',
  },
  TECHNICIAN: {
    label: 'Técnico',
    classes: 'bg-primary/10 text-primary border border-primary/20',
  },
}

export const PROFILE_OPTIONS: { value: ProfileUser; label: string; description: string }[] = [
  { value: 'ADMINISTRATOR', label: 'Administrador', description: 'Acesso total ao sistema e configurações' },
  { value: 'MANAGER', label: 'Gerente', description: 'Gestão de colaboradores, EPIs e relatórios' },
  { value: 'TECHNICIAN', label: 'Técnico', description: 'Registro de incidentes, exames e treinamentos' },
]

export function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}
