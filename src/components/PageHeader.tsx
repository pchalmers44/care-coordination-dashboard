import type { ReactNode } from 'react'

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className="pageHeader">
      <div>
        <h1 className="pageTitle">{title}</h1>
        {subtitle ? <p className="pageSubtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="pageActions">{actions}</div> : null}
    </div>
  )
}

