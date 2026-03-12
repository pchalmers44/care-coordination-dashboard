import { useMemo, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { PatientCard } from '../components/PatientCard'
import { useCareData } from '../store/patientStore'
import type { RiskLevel } from '../types/patient'

type RiskFilter = 'All' | RiskLevel

const riskOptions: RiskFilter[] = ['All', 'Critical', 'High', 'Moderate', 'Low']

export function PatientsPage() {
  const { patients, loading, error, refresh } = useCareData()
  const [query, setQuery] = useState('')
  const [risk, setRisk] = useState<RiskFilter>('All')

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return patients
      .filter((p) => (risk === 'All' ? true : p.riskLevel === risk))
      .filter((p) => {
        if (!normalizedQuery) return true
        return (
          p.name.toLowerCase().includes(normalizedQuery) ||
          p.primaryDx.toLowerCase().includes(normalizedQuery) ||
          p.conditions.join(' ').toLowerCase().includes(normalizedQuery)
        )
      })
  }, [patients, query, risk])

  return (
    <div className="page">
      <PageHeader
        title="Patients"
        subtitle="Search and triage your active panel"
        actions={
          <button className="btn btnSecondary" disabled={loading} onClick={() => void refresh()} type="button">
            Refresh
          </button>
        }
      />

      {error ? <div className="banner bannerCritical">{error}</div> : null}

      <div className="toolbar">
        <label className="field">
          <span className="fieldLabel">Search</span>
          <input
            className="input"
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, diagnosis, condition…"
            type="search"
            value={query}
          />
        </label>
        <label className="field">
          <span className="fieldLabel">Risk</span>
          <select className="select" onChange={(e) => setRisk(e.target.value as RiskFilter)} value={risk}>
            {riskOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && patients.length === 0 ? <div className="muted">Loading patients…</div> : null}
      {!loading && filtered.length === 0 ? <div className="muted">No matching patients.</div> : null}

      <div className="grid patientsGrid">
        {filtered.map((patient) => (
          <PatientCard key={patient.id} patient={patient} />
        ))}
      </div>
    </div>
  )
}
