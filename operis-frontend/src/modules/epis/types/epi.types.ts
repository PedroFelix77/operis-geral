export interface EpiItem {
  id: string
  name: string
  description: string | null
  caNumber: string | null
  active: boolean
  createdAt: string
}

export interface CreateEpiPayload {
  name: string
  description?: string
  caNumber?: string
}

export interface UpdateEpiPayload extends CreateEpiPayload {
  id: string
}

export type EpiFilter = 'all' | 'auditiva' | 'visual' | 'respiratoria' | 'maos' | 'cabeca' | 'inactive'
