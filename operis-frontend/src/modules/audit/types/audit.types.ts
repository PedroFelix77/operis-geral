export interface AuditLogItem {
  id: string
  source: string             // "IAM", "CORE"
  topic: string              // e.g. "iam.user.created"
  eventType: string          // e.g. "USER_CREATED"
  entity: string             // e.g. "user", "occupational-exam"
  entityId: string | null
  action: string             // e.g. "created", "registered"
  userId: string | null
  email: string | null
  profile: string | null
  ipAddress: string | null
  payload: Record<string, unknown>
  occurredAt: string
  createdAt: string
}

export type AuditActionKind = 'create' | 'update' | 'delete' | 'login' | 'permission' | 'other'

export interface AuditFilters {
  entity: string
  source: string
  search: string
}

/** Maps the raw `action`/`eventType` to a normalized display kind */
export function classifyAction(log: AuditLogItem): AuditActionKind {
  const a = (log.action || '').toLowerCase()
  const e = (log.eventType || '').toLowerCase()
  const hay = `${a} ${e}`
  if (/(delet|remov|deactiv|desativ|exclu)/.test(hay)) return 'delete'
  if (/(creat|criad|regist|add)/.test(hay)) return 'create'
  if (/(updat|atualiz|edit|chang)/.test(hay)) return 'update'
  if (/(login|logout|access|acesso|auth)/.test(hay)) return 'login'
  if (/(permiss|role|profile|perfil|reactiv|reativ)/.test(hay)) return 'permission'
  return 'other'
}

export const ACTION_CONFIG: Record<AuditActionKind, { label: string; classes: string; dot: string }> = {
  create: { label: 'Criação', classes: 'bg-primary-container/20 text-primary-container border border-primary-container/30', dot: 'bg-primary' },
  update: { label: 'Atualização', classes: 'bg-tertiary-container/20 text-tertiary border border-tertiary/20', dot: 'bg-tertiary' },
  delete: { label: 'Exclusão', classes: 'bg-error-container text-on-error-container border border-error/20', dot: 'bg-error' },
  login: { label: 'Acesso', classes: 'bg-surface-variant text-on-surface-variant border border-outline-variant', dot: 'bg-outline' },
  permission: { label: 'Permissão', classes: 'bg-secondary-container/30 text-on-secondary-container border border-secondary-container', dot: 'bg-secondary' },
  other: { label: 'Evento', classes: 'bg-surface-container text-on-surface-variant border border-outline-variant', dot: 'bg-outline' },
}

export const ENTITY_LABELS: Record<string, string> = {
  user: 'Usuário',
  employee: 'Colaborador',
  'employee-epi': 'EPI do Colaborador',
  'epi-request': 'Solicitação de EPI',
  'occupational-exam': 'Exame Ocupacional',
  incident: 'Incidente',
  'employee-training': 'Treinamento',
  sector: 'Setor',
  position: 'Cargo',
  training: 'Treinamento',
  epi: 'EPI',
}

export function entityLabel(entity: string): string {
  return ENTITY_LABELS[entity] ?? (entity ? entity.charAt(0).toUpperCase() + entity.slice(1) : 'Sistema')
}

export const ENTITY_FILTER_OPTIONS = [
  { value: '', label: 'Todos os Módulos' },
  { value: 'user', label: 'Usuários' },
  { value: 'employee', label: 'Colaboradores' },
  { value: 'incident', label: 'Incidentes' },
  { value: 'occupational-exam', label: 'Exames' },
  { value: 'epi-request', label: 'Solicitações de EPI' },
  { value: 'employee-training', label: 'Treinamentos' },
]

export const SOURCE_FILTER_OPTIONS = [
  { value: '', label: 'Todas as Origens' },
  { value: 'IAM', label: 'IAM (Acessos)' },
  { value: 'CORE', label: 'Core (Operação)' },
]
