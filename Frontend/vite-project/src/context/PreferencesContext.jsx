import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { TRANSLATIONS } from '../lib/i18n'

const PreferencesContext = createContext(null)

function readPref(key, fallback) {
  try {
    const value = window.localStorage.getItem(key)
    return value ?? fallback
  } catch {
    return fallback
  }
}

function writePref(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function PreferencesProvider({ children }) {
  const [lang, setLangState] = useState(() => (readPref('hm_lang', 'km') === 'en' ? 'en' : 'km'))
  const [displayCurrency, setDisplayCurrencyState] = useState(() =>
    readPref('hm_currency', 'USD') === 'KHR' ? 'KHR' : 'USD'
  )
  const [darkMode, setDarkModeState] = useState(() => {
    const stored = readPref('hm_theme', '')
    if (stored === 'dark') return true
    if (stored === 'light') return false
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  })

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = TRANSLATIONS[lang].appName
    writePref('hm_lang', lang)
  }, [lang])

  useEffect(() => {
    writePref('hm_currency', displayCurrency)
  }, [displayCurrency])

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    writePref('hm_theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const value = useMemo(
    () => ({
      lang,
      setLang: (next) => setLangState(next === 'en' ? 'en' : 'km'),
      toggleLang: () => setLangState((prev) => (prev === 'km' ? 'en' : 'km')),
      displayCurrency,
      setDisplayCurrency: (next) => setDisplayCurrencyState(next === 'KHR' ? 'KHR' : 'USD'),
      toggleCurrency: () => setDisplayCurrencyState((prev) => (prev === 'USD' ? 'KHR' : 'USD')),
      darkMode,
      setDarkMode: setDarkModeState,
      toggleDarkMode: () => setDarkModeState((prev) => !prev),
      t: TRANSLATIONS[lang],
    }),
    [lang, displayCurrency, darkMode]
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}
