import { Lock, LogIn, Mail, Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { getPreset } from '../lib/appearance'

export function LoginPage() {
  const { login, sessionExpired, clearSessionExpired } = useAuth()
  const { lang, toggleLang, darkMode, toggleDarkMode, appearance, t } = usePreferences()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api.prefetchCsrfCookie()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    clearSessionExpired()
    setSubmitting(true)
    try {
      await login(email.trim(), password)
      setPassword('')
    } catch (err) {
      setPassword('')
      if (err?.status === 422) {
        setError(t.loginErrorGeneric)
      } else {
        setError(getErrorMessage(err, t))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const preset = getPreset(appearance.background_preset)

  return (
    <div
      className="flex min-h-screen flex-col px-4 py-6 text-slate-900 dark:text-slate-100"
      style={{ backgroundImage: darkMode ? preset.darkBg : preset.lightBg }}
    >
      <div className="mx-auto flex w-full max-w-md items-center justify-end gap-2">
        <button
          type="button"
          onClick={toggleLang}
          className="surface-card inline-flex min-h-[48px] items-center rounded-2xl border border-slate-200/90 px-4 text-sm font-bold text-slate-800 shadow-xs hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100"
        >
          {lang === 'km' ? 'ខ្មែរ / EN' : 'EN / ខ្មែរ'}
        </button>
        <button
          type="button"
          onClick={toggleDarkMode}
          className="surface-card inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border border-slate-200/90 text-slate-800 shadow-xs hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100"
          aria-label={darkMode ? t.lightMode : t.darkMode}
        >
          {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-indigo-600" />}
        </button>
      </div>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
        <div className="surface-card animate-pop-in rounded-3xl border border-slate-200/90 p-6 shadow-xl dark:border-slate-800/90 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <img
              src="/icon.svg"
              alt={t.appName}
              className="h-20 w-20 rounded-3xl shadow-md"
              referrerPolicy="no-referrer"
            />
            <h1 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-slate-100">
              {t.appName}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t.tagline}</p>
          </div>

          {sessionExpired && !error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
            >
              {t.err401}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{t.email}</span>
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[54px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                placeholder="name@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{t.password}</span>
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[54px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-accent mt-2 inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-lg font-bold shadow-md transition-transform active:scale-[0.99] disabled:opacity-60"
            >
              <LogIn className="h-5 w-5" aria-hidden="true" />
              <span>{submitting ? t.signingIn : t.signIn}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            {t.noPublicSignup}
          </p>
        </div>
      </main>
    </div>
  )
}
