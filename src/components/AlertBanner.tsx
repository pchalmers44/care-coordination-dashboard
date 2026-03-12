import { Link } from 'react-router-dom'
import type { Alert } from '../types/alert'

function countUnacknowledged(alerts: Alert[]) {
  let critical = 0
  let total = 0
  for (const alert of alerts) {
    if (alert.acknowledged) continue
    total += 1
    if (alert.severity === 'Critical') critical += 1
  }
  return { critical, total }
}

export function AlertBanner({ alerts }: { alerts: Alert[] }) {
  const { critical, total } = countUnacknowledged(alerts)
  if (total === 0) return null

  return (
    <div className={`banner ${critical > 0 ? 'bannerCritical' : 'bannerInfo'}`} role="status">
      <div>
        <strong>{critical > 0 ? 'Critical alerts' : 'Active alerts'}:</strong> {critical > 0 ? `${critical} critical` : null}
        {critical > 0 ? ' • ' : null}
        {total} unacknowledged
      </div>
      <Link className="btn btnPrimary" to="/alerts">
        Review alerts
      </Link>
    </div>
  )
}
