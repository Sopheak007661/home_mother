import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, setUnauthorizedHandler } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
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

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser((current) => {
        if (current) {
          setSessionExpired(true)
        }
        return null
      })
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const res = await api.me()
        if (!active) return
        setUser(res?.data ?? null)
        if (res?.data) {
          await refreshExchangeRate()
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
  }, [refreshExchangeRate])

  const login = useCallback(
    async (email, password) => {
      const res = await api.login(email, password)
      const nextUser = res?.data ?? null
      setSessionExpired(false)
      setUser(nextUser)
      if (nextUser) {
        await refreshExchangeRate()
      }
      return nextUser
    },
    [refreshExchangeRate]
  )

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // Even if cookie already expired, clear local React state
    } finally {
      setUser(null)
      setSessionExpired(false)
    }
  }, [])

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
      login,
      logout,
    }),
    [user, checking, sessionExpired, exchangeRate, refreshExchangeRate, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
