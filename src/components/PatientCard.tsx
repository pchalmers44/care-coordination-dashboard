import type { Patient } from '../types/patient'

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`
}

function riskTone(level: Patient['riskLevel']) {
  switch (level) {
    case 'Critical':
      return 'toneCritical'
    case 'High':
      return 'toneHigh'
    case 'Moderate':
      return 'toneModerate'
    default:
      return 'toneLow'
  }
}

export interface PatientCardProps {
  patient: Patient
  onSelect?: (patient: Patient) => void
}

export function PatientCard({ patient, onSelect }: PatientCardProps) {
  return (
    <section className="card patientCard" aria-label={`Patient ${patient.name}`}>
      <div className="patientCardTop">
        <div>
          <div className="patientNameRow">
            <h3 className="patientName">{patient.name}</h3>
            <span className={`pill ${riskTone(patient.riskLevel)}`}>{patient.riskLevel}</span>
          </div>
          <p className="muted">
            {patient.age} • {patient.sex} • {patient.primaryDx}
          </p>
        </div>
        {onSelect ? (
          <button className="btn btnSecondary" onClick={() => onSelect(patient)} type="button">
            View
          </button>
        ) : null}
      </div>

      <div className="patientCardMetrics">
        <div className="metric">
          <span className="metricLabel">Overall risk</span>
          <span className="metricValue">{formatPercent(patient.riskScore)}</span>
          <div className="meter" aria-hidden="true">
            <div className={`meterFill ${riskTone(patient.riskLevel)}`} style={{ width: `${patient.riskScore * 100}%` }} />
          </div>
        </div>

        <div className="metricGrid">
          <div className="metricCompact">
            <span className="metricLabel">Readmission</span>
            <span className="metricValue">{formatPercent(patient.metrics.readmissionRisk)}</span>
          </div>
          <div className="metricCompact">
            <span className="metricLabel">Fall</span>
            <span className="metricValue">{formatPercent(patient.metrics.fallRisk)}</span>
          </div>
          <div className="metricCompact">
            <span className="metricLabel">Medication</span>
            <span className="metricValue">{formatPercent(patient.metrics.medicationRisk)}</span>
          </div>
          <div className="metricCompact">
            <span className="metricLabel">Social</span>
            <span className="metricValue">{formatPercent(patient.metrics.socialRisk)}</span>
          </div>
        </div>
      </div>

      <div className="patientCardBottom">
        <span className="muted">Care manager: {patient.careManager}</span>
        <span className="muted">
          Last encounter: {new Date(patient.lastEncounter).toLocaleDateString()}
        </span>
      </div>
    </section>
  )
}
