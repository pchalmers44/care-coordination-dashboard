import { NavLink } from 'react-router-dom'

import type { ReactNode } from 'react'
import logo from '../assets/Elligint Health Logo.png'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="appShell">
      <header className="appHeader">
        <div className="appTitle">
          <img alt="Elligint Health logo" className="appLogo" src={logo} />
          <div>
            <div className="appName">Elligint Health</div>
            <div className="appTagline">Care Coordination</div>
          </div>
        </div>
        <nav className="appNav" aria-label="Primary">
          <NavLink className={({ isActive }) => (isActive ? 'navLink navLinkActive' : 'navLink')} to="/">
            Dashboard
          </NavLink>
          <NavLink
            className={({ isActive }) => (isActive ? 'navLink navLinkActive' : 'navLink')}
            to="/patients"
          >
            Patients
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'navLink navLinkActive' : 'navLink')} to="/alerts">
            Alerts
          </NavLink>
        </nav>
      </header>
      <main className="appMain">{children}</main>
    </div>
  )
}
