export type AlertSeverity = 'Low' | 'Medium' | 'High' | 'Critical'

export type AlertCategory =
  | 'Medication'
  | 'Lab'
  | 'Appointment'
  | 'CareGap'
  | 'FallRisk'
  | 'Other'

export interface Alert {
  id: string
  patientId: string
  patientName: string
  category: AlertCategory
  severity: AlertSeverity
  message: string
  createdAt: string // ISO string
  acknowledged: boolean
}
