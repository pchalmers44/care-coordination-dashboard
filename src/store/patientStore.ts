import type { ReactNode } from 'react'
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import type { Alert } from '../types/alert'
import type { Patient } from '../types/patient'
import { acknowledgeAlert, getAlerts, getDashboardTrend, getPatients, type DashboardTrendPoint } from '../Services/api'
import { createMockAlertsSocket } from '../Services/websocket'

interface CareDataState {
  patients: Patient[]
  alerts: Alert[]
  trend: DashboardTrendPoint[]
  loading: boolean
  error: string | null
}

type CareDataAction =
  | { type: 'load_start' }
  | { type: 'load_success'; patients: Patient[]; alerts: Alert[]; trend: DashboardTrendPoint[] }
  | { type: 'load_error'; error: string }
  | { type: 'alert_received'; alert: Alert }
  | { type: 'alert_ack'; alertId: string }

const initialState: CareDataState = {
  patients: [],
  alerts: [],
  trend: [],
  loading: true,
  error: null,
}

function reducer(state: CareDataState, action: CareDataAction): CareDataState {
  switch (action.type) {
    case 'load_start':
      return { ...state, loading: true, error: null }
    case 'load_success':
      return {
        patients: action.patients,
        alerts: action.alerts,
        trend: action.trend,
        loading: false,
        error: null,
      }
    case 'load_error':
      return { ...state, loading: false, error: action.error }
    case 'alert_received':
      return { ...state, alerts: [action.alert, ...state.alerts] }
    case 'alert_ack':
      return {
        ...state,
        alerts: state.alerts.map((a) => (a.id === action.alertId ? { ...a, acknowledged: true } : a)),
      }
    default:
      return state
  }
}

interface CareDataContextValue extends CareDataState {
  refresh: () => Promise<void>
  acknowledge: (alertId: string) => Promise<void>
}

const CareDataContext = createContext<CareDataContextValue | null>(null)

export function CareDataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const refresh = useCallback(async () => {
    dispatch({ type: 'load_start' })
    try {
      const [patients, alerts, trend] = await Promise.all([getPatients(), getAlerts(), getDashboardTrend(14)])
      dispatch({ type: 'load_success', patients, alerts, trend })
    } catch (error) {
      dispatch({ type: 'load_error', error: error instanceof Error ? error.message : 'Unknown error' })
    }
  }, [])

  const acknowledge = useCallback(async (alertId: string) => {
    dispatch({ type: 'alert_ack', alertId })
    try {
      await acknowledgeAlert(alertId)
    } catch {
      // Best-effort mock; keep UI responsive.
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const socket = createMockAlertsSocket(() => state.patients)
    const unsubscribe = socket.subscribe((alert) => dispatch({ type: 'alert_received', alert }))
    socket.connect()
    return () => {
      unsubscribe()
      socket.disconnect()
    }
  }, [state.patients])

  const value = useMemo<CareDataContextValue>(
    () => ({
      ...state,
      refresh,
      acknowledge,
    }),
    [state, refresh, acknowledge],
  )

  return createElement(CareDataContext.Provider, { value }, children)
}

export function useCareData() {
  const value = useContext(CareDataContext)
  if (!value) throw new Error('useCareData must be used within CareDataProvider')
  return value
}
