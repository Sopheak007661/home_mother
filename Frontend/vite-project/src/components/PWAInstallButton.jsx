import { Download, X } from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { usePWAInstall } from '../hooks/usePWAInstall'

export function PWAInstallButton({ compact = false }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall()
  const { t } = usePreferences()
  const [showIOSGuide, setShowIOSGuide] = useState(false)

  if (isInstalled) return null

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5' : 'px-4'
        }`}
        aria-label={t.installApp}
        title={t.installApp}
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        {!compact && <span>{t.installApp}</span>}
      </button>
    )
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          aria-label={t.installOnIos}
          title={t.installOnIos}
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!compact && <span>{t.installOnIos}</span>}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t.installOnIos}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label={t.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <li>1. {t.iosGuideStep1}</li>
                <li>2. {t.iosGuideStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[40px] w-full rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
              >
                {t.close}
              </button>
            </div>
          </div>
        )}
      </>
    )
  }

  return null
}
