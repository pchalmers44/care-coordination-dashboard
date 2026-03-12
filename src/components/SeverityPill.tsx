import type { AlertSeverity } from '../types/alert'

function severityTone(severity: AlertSeverity) {
  switch (severity) {
    case 'Critical':
      return 'toneCritical'
    case 'High':
      return 'toneHigh'
    case 'Medium':
      return 'toneModerate'
    default:
      return 'toneLow'
  }
}

export function SeverityPill({ severity }: { severity: AlertSeverity }) {
  return <span className={`pill ${severityTone(severity)}`}>{severity}</span>
}

