import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, setUnauthorizedHandler } from '../lib/api'
import { DEFAULT_APPEARANCE } from '../lib/appearance'
import { clearDashboardCache } from '../lib/dashboardCache'
import { usePreferences } from './PreferencesContext'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { applySharedAppearance } = usePreferences()
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [exchangeRate, setExchangeRate] = useState('4000.00')

  const refreshExchangeRate = useCallback(async () => {
    try {
      const res = await api.exchangeRate()
      if (res?.data?.value) {
        setExchangeRate(String(res.data.value))
      }
    } catch {
      // Keep current rate if settings endpoint fails transiently
    }
  }, [])

  const refreshAppearance = useCallback(async () => {
    try {
      const res = await api.appearance()
      if (res?.data) {
        applySharedAppearance(res.data, true)
      }
    } catch {
      // Keep local appearance fallback if endpoint fails transiently
    }
  }, [applySharedAppearance])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearDashboardCache()
      setUser((current) => {
        if (current) {
          setSessionExpired(true)
        }
        return null
      })
      applySharedAppearance(DEFAULT_APPEARANCE, false)
    })
    return () => setUnauthorizedHandler(null)
  }, [applySharedAppearance])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await api.me()
        if (!active) return
        const nextUser = res?.data ?? null
        setUser(nextUser)
        if (nextUser) {
          // Do not block dashboard mount on secondary settings requests.
          void Promise.all([refreshExchangeRate(), refreshAppearance()])
        }
      } catch {
        if (active) setUser(null)
      } finally {
        if (active) setChecking(false)
      }
    })()
    return () => {
      active = false
    }
  }, [refreshExchangeRate, refreshAppearance])

  const login = useCallback(
    async (email, password) => {
      const res = await api.login(email, password)
      const nextUser = res?.data ?? null
      setSessionExpired(false)
      setUser(nextUser)
      if (nextUser) {
        // Run settings refreshes in parallel with Dashboard instead of blocking navigation.
        void Promise.all([refreshExchangeRate(), refreshAppearance()])
      }
      return nextUser
    },
    [refreshExchangeRate, refreshAppearance]
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // Even if cookie already expired, clear local React state
    } finally {
      clearDashboardCache()
      setUser(null)
      setSessionExpired(false)
      applySharedAppearance(DEFAULT_APPEARANCE, false)
    }
  }, [applySharedAppearance])

  const value = useMemo(
    () => ({
      user,
      isAdmin: user?.role === 'admin',
      checking,
      sessionExpired,
      clearSessionExpired: () => setSessionExpired(false),
      exchangeRate,
      setExchangeRate,
      refreshExchangeRate,
      refreshAppearance,
      login,
      logout,
    }),
    [
      user,
      checking,
      sessionExpired,
      exchangeRate,
      refreshExchangeRate,
      refreshAppearance,
      login,
      logout,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
