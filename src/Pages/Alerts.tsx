import { useMemo, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { SeverityPill } from '../components/SeverityPill'
import { useCareData } from '../store/patientStore'
import type { Alert } from '../types/alert'

function sortByCreatedAtDesc(alerts: Alert[]) {
  return [...alerts].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function AlertsPage() {
  const { alerts, loading, error, acknowledge, refresh } = useCareData()
  const [showUnack, setShowUnack] = useState(true)

  const visible = useMemo(() => {
    const sorted = sortByCreatedAtDesc(alerts)
    return showUnack ? sorted.filter((a) => !a.acknowledged) : sorted
  }, [alerts, showUnack])

  const unackCount = alerts.filter((a) => !a.acknowledged).length

  return (
    <div className="page">
      <PageHeader
        title="Alerts"
        subtitle={`${unackCount} unacknowledged • mock real-time updates`}
        actions={
          <button className="btn btnSecondary" disabled={loading} onClick={() => void refresh()} type="button">
            Refresh
          </button>
        }
      />

      {error ? <div className="banner bannerCritical">{error}</div> : null}

      <div className="toolbar">
        <label className="checkbox">
          <input checked={showUnack} onChange={(e) => setShowUnack(e.target.checked)} type="checkbox" />
          Show only unacknowledged
        </label>
      </div>

      <div className="card tableCard">
        <div className="tableWrap" role="region" aria-label="Alerts table" tabIndex={0}>
          <table className="table">
            <thead>
              <tr>
                <th>Severity</th>
                <th>Category</th>
                <th>Patient</th>
                <th>Message</th>
                <th>Created</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((alert) => (
                <tr className={alert.acknowledged ? 'rowMuted' : undefined} key={alert.id}>
                  <td>
                    <SeverityPill severity={alert.severity} />
                  </td>
                  <td>{alert.category}</td>
                  <td>{alert.patientName}</td>
                  <td className="truncate">{alert.message}</td>
                  <td className="nowrap">{new Date(alert.createdAt).toLocaleString()}</td>
                  <td className="cellRight">
                    {alert.acknowledged ? (
                      <span className="muted">Acknowledged</span>
                    ) : (
                      <button
                        className="btn btnPrimary"
                        onClick={() => void acknowledge(alert.id)}
                        type="button"
                      >
                        Acknowledge
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && visible.length === 0 ? (
                <tr>
                  <td className="muted" colSpan={6}>
                    No alerts to show.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
