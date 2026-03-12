import { Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AlertsPage } from './Pages/Alerts'
import { DashboardPage } from './Pages/Dashboard'
import { PatientsPage } from './Pages/Patients'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route element={<DashboardPage />} path="/" />
        <Route element={<PatientsPage />} path="/patients" />
        <Route element={<AlertsPage />} path="/alerts" />
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </Layout>
  )
}
