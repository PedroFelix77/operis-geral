export type EpiRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'DELIVERED'

export interface EpiRequestItem {
  id: string
  employeeId: string
  epiId: string
  reason: string
  status: EpiRequestStatus
  responseNote: string | null
  handledBy: string | null
  handledAt: string | null
  createdAt: string
}

export interface PublicEpiItem {
  id: string
  name: string
  caNumber: string | null
  active: boolean
}

export const STATUS_CONFIG: Record<
  EpiRequestStatus,
  { label: string; classes: string; dot: string }
> = {
  PENDING: {
    label: 'Pendente',
    classes: 'bg-tertiary/10 text-tertiary border border-tertiary/20',
    dot: 'bg-tertiary',
  },
  APPROVED: {
    label: 'Aprovado',
    classes: 'bg-primary/10 text-primary border border-primary/20',
    dot: 'bg-primary',
  },
  REJECTED: {
    label: 'Rejeitado',
    classes: 'bg-error/10 text-error border border-error/20',
    dot: 'bg-error',
  },
  DELIVERED: {
    label: 'Entregue',
    classes: 'bg-secondary/10 text-secondary border border-secondary/20',
    dot: 'bg-secondary',
  },
}
