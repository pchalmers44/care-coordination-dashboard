import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertBanner } from '../components/AlertBanner'
import { PageHeader } from '../components/PageHeader'
import { StatCard } from '../components/StatCard'
import { useCareData } from '../store/patientStore'

function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`
}

function avg(values: number[]) {
  if (values.length === 0) return 0
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

function riskColor(level: string) {
  switch (level) {
    case 'Critical':
      return '#ef4444'
    case 'High':
      return '#f0a43c'
    case 'Moderate':
      return '#2f4aa0'
    default:
      return '#22c55e'
  }
}

export function DashboardPage() {
  const { patients, alerts, trend, loading, error, refresh } = useCareData()
  const axisTick = { fill: 'rgba(15,23,42,0.62)', fontSize: 12 }
  const gridStroke = 'rgba(15,23,42,0.10)'

  const highRisk = patients.filter((p) => p.riskScore >= 0.7)
  const critical = patients.filter((p) => p.riskScore >= 0.85)
  const avgReadmission = avg(patients.map((p) => p.metrics.readmissionRisk))
  const avgFall = avg(patients.map((p) => p.metrics.fallRisk))

  const distribution = [
    { level: 'Low', value: patients.filter((p) => p.riskLevel === 'Low').length },
    { level: 'Moderate', value: patients.filter((p) => p.riskLevel === 'Moderate').length },
    { level: 'High', value: patients.filter((p) => p.riskLevel === 'High').length },
    { level: 'Critical', value: patients.filter((p) => p.riskLevel === 'Critical').length },
  ].filter((d) => d.value > 0)

  const topRisk = [...patients]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 6)
    .map((p) => ({ name: p.name.split(' ')[0], risk: Math.round(p.riskScore * 100) }))

  return (
    <div className="page">
      <PageHeader
        title="Dashboard"
        subtitle="Risk metrics and active care-coordination work"
        actions={
          <button className="btn btnSecondary" disabled={loading} onClick={() => void refresh()} type="button">
            Refresh
          </button>
        }
      />

      <AlertBanner alerts={alerts} />

      {error ? <div className="banner bannerCritical">{error}</div> : null}

      <div className="grid statsGrid">
        <StatCard subtitle="Active panel" title="Patients" value={<span className="big">{patients.length}</span>} />
        <StatCard
          subtitle="≥ 70% overall risk"
          title="High risk"
          value={<span className="big">{highRisk.length}</span>}
          footer={<span className="muted">{critical.length} critical</span>}
        />
        <StatCard title="Avg readmission" value={<span className="big">{formatPercent(avgReadmission)}</span>} />
        <StatCard title="Avg fall risk" value={<span className="big">{formatPercent(avgFall)}</span>} />
      </div>

      <div className="grid chartGrid">
        <section className="card">
          <h3 className="cardTitle">Average risk trend (14 days)</h3>
          <div className="chart">
            <ResponsiveContainer height={260} width="100%">
              <LineChart data={trend} margin={{ left: 6, right: 6, top: 10, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} strokeDasharray="4 4" />
                <XAxis dataKey="date" hide tick={axisTick} />
                <YAxis domain={[0, 1]} tick={axisTick} tickFormatter={(v) => `${Math.round(v * 100)}%`} width={44} />
                <Tooltip formatter={(v) => formatPercent(Number(v))} labelFormatter={(l) => `Date: ${l}`} />
                <Line dataKey="avgRisk" dot={false} stroke="#2f4aa0" strokeWidth={2} type="monotone" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h3 className="cardTitle">High vs critical volume</h3>
          <div className="chart">
            <ResponsiveContainer height={260} width="100%">
              <BarChart data={trend} margin={{ left: 6, right: 6, top: 10, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} strokeDasharray="4 4" />
                <XAxis dataKey="date" hide tick={axisTick} />
                <YAxis allowDecimals={false} tick={axisTick} width={40} />
                <Tooltip />
                <Legend wrapperStyle={{ color: 'rgba(15,23,42,0.62)' }} />
                <Bar dataKey="highRiskCount" fill="#f0a43c" name="High risk" />
                <Bar dataKey="criticalCount" fill="#ef4444" name="Critical" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h3 className="cardTitle">Risk distribution</h3>
          <div className="chart">
            <ResponsiveContainer height={260} width="100%">
              <PieChart>
                <Tooltip />
                <Pie data={distribution} dataKey="value" innerRadius={62} nameKey="level" outerRadius={92} paddingAngle={3}>
                  {distribution.map((entry) => (
                    <Cell fill={riskColor(entry.level)} key={entry.level} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ color: 'rgba(15,23,42,0.62)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card">
          <h3 className="cardTitle">Top risk patients</h3>
          <div className="chart">
            <ResponsiveContainer height={260} width="100%">
              <BarChart data={topRisk} layout="vertical" margin={{ left: 10, right: 10, top: 10, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} strokeDasharray="4 4" />
                <XAxis domain={[0, 100]} tick={axisTick} tickFormatter={(v) => `${v}%`} type="number" />
                <YAxis dataKey="name" tick={axisTick} type="category" width={70} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="risk" fill="#2f4aa0" radius={[6, 6, 6, 6]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  )
}
