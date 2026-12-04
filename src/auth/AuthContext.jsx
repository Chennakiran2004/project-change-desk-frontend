/* eslint-disable react-refresh/only-export-components -- context provider and hook belong together */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { setUnauthorizedHandler } from '../api/client'
import * as api from '../api/api'

const AuthContext = createContext(null)

function loadStored() {
  try {
    const stored = JSON.parse(localStorage.getItem('auth'))
    return stored?.token && stored?.org ? stored : null
  } catch {
    return null
  }
}

// Shape shared by the login and /me responses.
function toSession(token, data) {
  const org = data.organisation || {}
  return {
    token,
    role: data.role || data.user?.role,
    username: data.user?.username || '',
    org: {
      name: org.name || '',
      requireRejectComment: Boolean(org.require_reject_comment),
    },
  }
}

function store(session) {
  localStorage.setItem('auth', JSON.stringify(session))
  return session
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadStored)
  const token = auth?.token

  const clear = useCallback(() => {
    localStorage.removeItem('auth')
    setAuth(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(clear)
    return () => setUnauthorizedHandler(null)
  }, [clear])

  // Refresh role and branding from the server when a stored session is restored.
  useEffect(() => {
    if (!token) return
    let cancelled = false
    api.getMe()
      .then((data) => {
        if (!cancelled) setAuth(store(toSession(token, data)))
      })
      .catch(() => {
        // A 401 already cleared the session; other failures keep the stored copy.
      })
    return () => {
      cancelled = true
    }
  }, [token])

  const login = useCallback(async (identifier, password) => {
    const data = await api.login(identifier, password)
    const session = store(toSession(data.token, data))
    setAuth(session)
    return session
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // The local session is cleared regardless.
    }
    clear()
  }, [clear])

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
