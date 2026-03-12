import type { ReactNode } from 'react'

export interface StatCardProps {
  title: string
  value: ReactNode
  subtitle?: string
  footer?: ReactNode
}

export function StatCard({ title, value, subtitle, footer }: StatCardProps) {
  return (
    <section className="card statCard" aria-label={title}>
      <div className="statCardHeader">
        <h3 className="statCardTitle">{title}</h3>
        {subtitle ? <p className="statCardSubtitle">{subtitle}</p> : null}
      </div>
      <div className="statCardValue">{value}</div>
      {footer ? <div className="statCardFooter">{footer}</div> : null}
    </section>
  )
}
