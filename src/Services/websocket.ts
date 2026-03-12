import type { Alert } from '../types/alert'
import type { Patient } from '../types/patient'
import { createRandomAlert } from './api'

type Listener = (alert: Alert) => void

export interface AlertsSocket {
  connect: () => void
  disconnect: () => void
  subscribe: (listener: Listener) => () => void
}

export function createMockAlertsSocket(getPatients: () => Patient[]): AlertsSocket {
  const listeners = new Set<Listener>()
  let timer: number | undefined
  let counter = 0

  const connect = () => {
    if (timer !== undefined) return
    timer = window.setInterval(() => {
      const patients = getPatients()
      if (!patients.length) return
      counter += 1
      const alert = createRandomAlert(patients, `socket-${counter}`)
      for (const listener of listeners) listener(alert)
    }, 15000)
  }

  const disconnect = () => {
    if (timer === undefined) return
    window.clearInterval(timer)
    timer = undefined
  }

  const subscribe = (listener: Listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  return { connect, disconnect, subscribe }
}
