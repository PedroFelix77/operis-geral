export type RiskLevel = 'NORMAL' | 'HIGH' | 'CRITICAL'

export interface PositionItem {
  id: string
  positionName: string
  description: string | null
  riskLevel: RiskLevel
  active: boolean
  createdAt: string
}

export interface CreatePositionPayload {
  positionName: string
  description?: string
  riskLevel: RiskLevel
}

export interface UpdatePositionPayload extends CreatePositionPayload {
  id: string
}

export const RISK_LEVEL_CONFIG: Record<RiskLevel, { label: string; classes: string; dot: string }> = {
  NORMAL: {
    label: 'NORMAL',
    classes: 'bg-primary/10 text-primary border border-primary/20',
    dot: 'bg-primary',
  },
  HIGH: {
    label: 'HIGH',
    classes: 'bg-[#FFF8E1] text-[#F57F17] border border-[#FBC02D]/30',
    dot: 'bg-[#FBC02D]',
  },
  CRITICAL: {
    label: 'CRITICAL',
    classes: 'bg-error-container text-on-error-container border border-error/20',
    dot: 'bg-error',
  },
}
