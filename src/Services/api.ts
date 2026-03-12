import type { Alert, AlertCategory, AlertSeverity } from '../types/alert'
import type { Patient, PatientRiskPoint, RiskLevel } from '../types/patient'

export interface DashboardTrendPoint {
  date: string // YYYY-MM-DD
  avgRisk: number
  highRiskCount: number
  criticalCount: number
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function round2(value: number) {
  return Math.round(value * 100) / 100
}

function isoDaysAgo(daysAgo: number) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return date.toISOString()
}

function toYmd(iso: string) {
  return iso.slice(0, 10)
}

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

function hashString(input: string) {
  let hash = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function riskLevelFromScore(score: number): RiskLevel {
  if (score >= 0.85) return 'Critical'
  if (score >= 0.7) return 'High'
  if (score >= 0.45) return 'Moderate'
  return 'Low'
}

function makePatient(
  partial: Omit<Patient, 'riskLevel'> & { riskLevel?: RiskLevel },
): Patient {
  const computedLevel = partial.riskLevel ?? riskLevelFromScore(partial.riskScore)
  return { ...partial, riskLevel: computedLevel }
}

const mockPatients: Patient[] = [
  makePatient({
    id: 'p-1001',
    name: 'Maria Alvarez',
    age: 72,
    sex: 'F',
    primaryDx: 'CHF exacerbation',
    conditions: ['CHF', 'HTN', 'CKD 3'],
    careManager: 'J. Nguyen, RN',
    lastEncounter: isoDaysAgo(4),
    nextAppointment: isoDaysAgo(-6),
    metrics: { readmissionRisk: 0.84, fallRisk: 0.52, medicationRisk: 0.61, socialRisk: 0.46 },
    riskScore: 0.82,
  }),
  makePatient({
    id: 'p-1002',
    name: 'James Carter',
    age: 58,
    sex: 'M',
    primaryDx: 'Type 2 diabetes',
    conditions: ['T2DM', 'HLD', 'OSA'],
    careManager: 'A. Patel, LCSW',
    lastEncounter: isoDaysAgo(9),
    nextAppointment: isoDaysAgo(-14),
    metrics: { readmissionRisk: 0.38, fallRisk: 0.22, medicationRisk: 0.49, socialRisk: 0.41 },
    riskScore: 0.44,
  }),
  makePatient({
    id: 'p-1003',
    name: 'Evelyn Brooks',
    age: 80,
    sex: 'F',
    primaryDx: 'Post-op rehab',
    conditions: ['Osteoporosis', 'Falls', 'Anemia'],
    careManager: 'S. Kim, PT',
    lastEncounter: isoDaysAgo(2),
    nextAppointment: isoDaysAgo(-3),
    metrics: { readmissionRisk: 0.63, fallRisk: 0.91, medicationRisk: 0.33, socialRisk: 0.28 },
    riskScore: 0.86,
  }),
  makePatient({
    id: 'p-1004',
    name: 'Noah Johnson',
    age: 66,
    sex: 'M',
    primaryDx: 'COPD',
    conditions: ['COPD', 'HTN'],
    careManager: 'R. Singh, RN',
    lastEncounter: isoDaysAgo(12),
    nextAppointment: isoDaysAgo(-9),
    metrics: { readmissionRisk: 0.71, fallRisk: 0.35, medicationRisk: 0.57, socialRisk: 0.32 },
    riskScore: 0.68,
  }),
  makePatient({
    id: 'p-1005',
    name: 'Olivia Chen',
    age: 43,
    sex: 'F',
    primaryDx: 'Asthma',
    conditions: ['Asthma', 'Anxiety'],
    careManager: 'M. Rivera, RN',
    lastEncounter: isoDaysAgo(20),
    nextAppointment: isoDaysAgo(-21),
    metrics: { readmissionRisk: 0.22, fallRisk: 0.08, medicationRisk: 0.31, socialRisk: 0.36 },
    riskScore: 0.27,
  }),
  makePatient({
    id: 'p-1006',
    name: 'William Davis',
    age: 75,
    sex: 'M',
    primaryDx: 'AKI follow-up',
    conditions: ['CKD 4', 'CHF', 'AFib'],
    careManager: 'T. Owens, RN',
    lastEncounter: isoDaysAgo(1),
    nextAppointment: isoDaysAgo(-5),
    metrics: { readmissionRisk: 0.92, fallRisk: 0.55, medicationRisk: 0.73, socialRisk: 0.52 },
    riskScore: 0.9,
  }),
  makePatient({
    id: 'p-1007',
    name: 'Aisha Hassan',
    age: 62,
    sex: 'F',
    primaryDx: 'Hypertension',
    conditions: ['HTN', 'Obesity'],
    careManager: 'A. Patel, LCSW',
    lastEncounter: isoDaysAgo(16),
    nextAppointment: isoDaysAgo(-12),
    metrics: { readmissionRisk: 0.31, fallRisk: 0.19, medicationRisk: 0.48, socialRisk: 0.44 },
    riskScore: 0.41,
  }),
  makePatient({
    id: 'p-1008',
    name: 'Lucas Miller',
    age: 69,
    sex: 'M',
    primaryDx: 'Stroke aftercare',
    conditions: ['CVA', 'Dysphagia', 'Depression'],
    careManager: 'J. Nguyen, RN',
    lastEncounter: isoDaysAgo(6),
    nextAppointment: isoDaysAgo(-10),
    metrics: { readmissionRisk: 0.77, fallRisk: 0.68, medicationRisk: 0.59, socialRisk: 0.51 },
    riskScore: 0.76,
  }),
  makePatient({
    id: 'p-1009',
    name: 'Sophia Martinez',
    age: 51,
    sex: 'F',
    primaryDx: 'Chronic pain',
    conditions: ['Chronic pain', 'Depression'],
    careManager: 'L. Price, PharmD',
    lastEncounter: isoDaysAgo(7),
    nextAppointment: isoDaysAgo(-18),
    metrics: { readmissionRisk: 0.46, fallRisk: 0.21, medicationRisk: 0.69, socialRisk: 0.57 },
    riskScore: 0.53,
  }),
  makePatient({
    id: 'p-1010',
    name: 'Henry Thompson',
    age: 79,
    sex: 'M',
    primaryDx: 'Pneumonia',
    conditions: ['COPD', 'CHF', 'Frailty'],
    careManager: 'R. Singh, RN',
    lastEncounter: isoDaysAgo(3),
    nextAppointment: isoDaysAgo(-2),
    metrics: { readmissionRisk: 0.89, fallRisk: 0.73, medicationRisk: 0.62, socialRisk: 0.48 },
    riskScore: 0.88,
  }),
  makePatient({
    id: 'p-1011',
    name: 'Charlotte Wilson',
    age: 60,
    sex: 'F',
    primaryDx: 'Post-discharge check',
    conditions: ['T2DM', 'HTN'],
    careManager: 'M. Rivera, RN',
    lastEncounter: isoDaysAgo(10),
    nextAppointment: isoDaysAgo(-7),
    metrics: { readmissionRisk: 0.58, fallRisk: 0.27, medicationRisk: 0.45, socialRisk: 0.33 },
    riskScore: 0.55,
  }),
  makePatient({
    id: 'p-1012',
    name: 'Ethan Moore',
    age: 47,
    sex: 'M',
    primaryDx: 'Behavioral health',
    conditions: ['MDD', 'AUD'],
    careManager: 'A. Patel, LCSW',
    lastEncounter: isoDaysAgo(5),
    nextAppointment: isoDaysAgo(-8),
    metrics: { readmissionRisk: 0.49, fallRisk: 0.14, medicationRisk: 0.52, socialRisk: 0.76 },
    riskScore: 0.6,
  }),
]

function makeAlert(partial: Omit<Alert, 'acknowledged'> & { acknowledged?: boolean }): Alert {
  return { ...partial, acknowledged: partial.acknowledged ?? false }
}

const mockAlerts: Alert[] = [
  makeAlert({
    id: 'a-2001',
    patientId: 'p-1001',
    patientName: 'Maria Alvarez',
    category: 'Medication',
    severity: 'High',
    message: 'Missed diuretic refill; outreach recommended.',
    createdAt: isoDaysAgo(0),
  }),
  makeAlert({
    id: 'a-2002',
    patientId: 'p-1003',
    patientName: 'Evelyn Brooks',
    category: 'FallRisk',
    severity: 'Critical',
    message: 'Recent fall reported; schedule safety assessment.',
    createdAt: isoDaysAgo(1),
  }),
  makeAlert({
    id: 'a-2003',
    patientId: 'p-1008',
    patientName: 'Lucas Miller',
    category: 'Appointment',
    severity: 'Medium',
    message: 'Therapy visit overdue by 7 days.',
    createdAt: isoDaysAgo(2),
  }),
  makeAlert({
    id: 'a-2004',
    patientId: 'p-1006',
    patientName: 'William Davis',
    category: 'Lab',
    severity: 'High',
    message: 'Creatinine trending up; review labs.',
    createdAt: isoDaysAgo(0),
  }),
]

export async function getPatients() {
  await delay(350)
  return [...mockPatients].sort((a, b) => b.riskScore - a.riskScore)
}

export async function getAlerts() {
  await delay(300)
  return [...mockAlerts].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function acknowledgeAlert(alertId: string) {
  await delay(150)
  const index = mockAlerts.findIndex((a) => a.id === alertId)
  if (index === -1) throw new Error('Alert not found')
  mockAlerts[index] = { ...mockAlerts[index], acknowledged: true }
  return mockAlerts[index]
}

export async function getPatientRiskSeries(patientId: string, days = 14): Promise<PatientRiskPoint[]> {
  await delay(200)
  const patient = mockPatients.find((p) => p.id === patientId)
  const base = patient?.riskScore ?? 0.5

  const seed = hashString(patientId)
  const rand = mulberry32(seed)
  const points: PatientRiskPoint[] = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const dateIso = isoDaysAgo(offset)
    const noise = (rand() - 0.5) * 0.12
    const drift = (rand() - 0.5) * 0.04
    points.push({
      date: toYmd(dateIso),
      riskScore: clamp01(round2(base + noise + drift)),
    })
  }
  return points
}

export async function getDashboardTrend(days = 14): Promise<DashboardTrendPoint[]> {
  await delay(250)
  const seriesByPatient = await Promise.all(
    mockPatients.map(async (patient) => ({ patient, series: await getPatientRiskSeries(patient.id, days) })),
  )

  const byDate = new Map<
    string,
    { date: string; sum: number; count: number; high: number; critical: number }
  >()

  for (const entry of seriesByPatient) {
    for (const point of entry.series) {
      const current = byDate.get(point.date) ?? {
        date: point.date,
        sum: 0,
        count: 0,
        high: 0,
        critical: 0,
      }
      current.sum += point.riskScore
      current.count += 1
      if (point.riskScore >= 0.7) current.high += 1
      if (point.riskScore >= 0.85) current.critical += 1
      byDate.set(point.date, current)
    }
  }

  return [...byDate.values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((row) => ({
      date: row.date,
      avgRisk: round2(row.sum / Math.max(1, row.count)),
      highRiskCount: row.high,
      criticalCount: row.critical,
    }))
}

export function createRandomAlert(patients: Patient[], seedInput: string): Alert {
  const rand = mulberry32(hashString(seedInput))
  const patient = patients[Math.floor(rand() * patients.length)]

  const categories: AlertCategory[] = ['Medication', 'Lab', 'Appointment', 'CareGap', 'FallRisk', 'Other']
  const severities: AlertSeverity[] = ['Low', 'Medium', 'High', 'Critical']
  const category = categories[Math.floor(rand() * categories.length)]
  const severity = severities[Math.floor(rand() * severities.length)]

  const messageByCategory: Record<AlertCategory, string[]> = {
    Medication: ['Potential interaction flagged.', 'Medication adherence check needed.', 'Refill gap detected.'],
    Lab: ['Abnormal lab result posted.', 'Lab follow-up needed.', 'Result trending outside range.'],
    Appointment: ['Visit overdue; outreach recommended.', 'Upcoming visit needs confirmation.', 'No-show follow-up needed.'],
    CareGap: ['Vaccination care gap identified.', 'Screening overdue.', 'Chronic condition follow-up due.'],
    FallRisk: ['Fall risk elevated; consider PT referral.', 'Home safety review recommended.', 'Recent fall reported.'],
    Other: ['Care team note requires review.', 'New message from patient portal.', 'Referral pending scheduling.'],
  }

  const now = new Date()
  const alert: Alert = {
    id: `a-${now.getTime()}`,
    patientId: patient.id,
    patientName: patient.name,
    category,
    severity,
    message: messageByCategory[category][Math.floor(rand() * messageByCategory[category].length)],
    createdAt: now.toISOString(),
    acknowledged: false,
  }

  mockAlerts.unshift(alert)
  return alert
}
