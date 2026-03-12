export type Sex = 'F' | 'M' | 'X'

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical'

export interface RiskMetrics {
  readmissionRisk: number
  fallRisk: number
  medicationRisk: number
  socialRisk: number
}

export interface Patient {
  id: string
  name: string
  age: number
  sex: Sex
  primaryDx: string
  conditions: string[]
  careManager: string
  lastEncounter: string // ISO string
  nextAppointment?: string // ISO string
  riskScore: number // 0..1
  riskLevel: RiskLevel
  metrics: RiskMetrics
}

export interface PatientRiskPoint {
  date: string // YYYY-MM-DD
  riskScore: number // 0..1
}
