import { LogOut, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PWAInstallButton } from '../components/PWAInstallButton'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { formatNumber } from '../lib/format'

export function SettingsPage() {
  const { user, isAdmin, exchangeRate, setExchangeRate, logout } = useAuth()
  const {
    lang,
    setLang,
    displayCurrency,
    setDisplayCurrency,
    darkMode,
    setDarkMode,
    t,
  } = usePreferences()

  const [rateInput, setRateInput] = useState(exchangeRate)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedMsg, setSavedMsg] = useState('')

  useEffect(() => {
    setRateInput(exchangeRate)
  }, [exchangeRate])

  const handleSaveRate = async (e) => {
    e.preventDefault()
    setError('')
    setSavedMsg('')
    setSaving(true)
    try {
      const res = await api.updateExchangeRate(rateInput.trim())
      const nextRate = res?.data?.value || rateInput.trim()
      setExchangeRate(String(nextRate))
      setSavedMsg(t.exchangeRateSaved)
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Exchange Rate */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.exchangeRateLabel}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{t.exchangeRateHelp}</p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
          >
            {error}
          </div>
        )}
        {savedMsg && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            {savedMsg}
          </div>
        )}

        {isAdmin ? (
          <form onSubmit={handleSaveRate} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="text"
              inputMode="decimal"
              required
              pattern="^\d{1,8}(\.\d{1,2})?$"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-white px-3.5 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 whitespace-nowrap"
            >
              {saving ? t.saving : t.save}
            </button>
          </form>
        ) : (
          <p className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatNumber(exchangeRate, lang)} ៛
          </p>
        )}
      </section>

      {/* Display preferences */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.displayPreferences}
        </h2>
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.languageLabel}
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setLang('km')}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold ${
                  lang === 'km'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.currencyDisplayLabel}
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setDisplayCurrency('USD')}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold ${
                  displayCurrency === 'USD'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setDisplayCurrency('KHR')}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold ${
                  displayCurrency === 'KHR'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                KHR (៛)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t.themeLabel}
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setDarkMode(false)}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold ${
                  !darkMode
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.lightMode}
              </button>
              <button
                type="button"
                onClick={() => setDarkMode(true)}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-semibold ${
                  darkMode
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t.darkMode}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <PWAInstallButton />
          </div>
        </div>
      </section>

      {/* Account & Security */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.securitySummary}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.securityNote}
            </p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {user?.name} · {user?.email} · {isAdmin ? t.adminRole : t.viewerRole}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-slate-950 dark:text-red-400 dark:hover:bg-red-950/50"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>{t.logout}</span>
        </button>
      </section>
    </div>
  )
}
