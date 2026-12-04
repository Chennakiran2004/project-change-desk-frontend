/* eslint-disable react-refresh/only-export-components -- context provider and hook belong together */
import { createContext, useCallback, useContext } from 'react'
import { useLocation } from 'react-router-dom'
import * as api from '../api/api'
import useFetch from '../hooks/useFetch'
import { useAuth } from '../auth/AuthContext'

export const ALERT_ROLES = ['marketing', 'sales']

const AlertsContext = createContext(null)

export function AlertsProvider({ children }) {
  const { auth } = useAuth()
  const { pathname } = useLocation()
  const enabled = ALERT_ROLES.includes(auth?.role)

  // Re-created on navigation so the unread count stays current between screens.
  const fetchAlerts = useCallback(
    () => (enabled ? api.getAlerts() : Promise.resolve(null)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enabled, pathname],
  )
  const state = useFetch(fetchAlerts)

  const value = {
    ...state,
    alerts: state.data?.alerts || [],
    unreadCount: state.data?.unread_count || 0,
  }

  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>
}

export function useAlerts() {
  return useContext(AlertsContext)
}
