export interface TrainingItem {
  id: string
  name: string
  description: string | null
  workload: number | null      // hours
  validityDays: number
  mandatory: boolean
  active: boolean
  createdAt: string
}

export interface CreateTrainingPayload {
  name: string
  description?: string
  workload?: number | null
  validityDays: number
  mandatory: boolean
}

export interface UpdateTrainingPayload extends CreateTrainingPayload {
  id: string
}

export type TrainingStatusFilter = 'all' | 'active' | 'inactive'

/** Formats validityDays for display */
export function formatValidity(days: number): string {
  if (days >= 36500) return 'Indeterminado'
  if (days % 365 === 0) {
    const years = days / 365
    return years === 1 ? '1 ano' : `${years} anos`
  }
  if (days % 30 === 0) {
    const months = days / 30
    return months === 1 ? '1 mês' : `${months} meses`
  }
  return `${days} dias`
}
