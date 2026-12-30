import { FileDown, ImageDown, Share2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { downloadElementAsPdf, downloadElementAsPng, shareElementAsPng } from '../lib/export'

export function ShareExportModal({ open, title, filename, children, onClose }) {
  const { t } = usePreferences()
  const captureRef = useRef(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  if (!open) return null

  const runAction = async (kind, fn) => {
    if (!captureRef.current) return
    setError('')
    setBusy(kind)
    try {
      await fn(captureRef.current)
    } catch {
      setError(t.exportFailed)
    } finally {
      setBusy('')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:max-h-[92vh] sm:rounded-xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-5 sm:py-4">
          <h3 className="min-w-0 truncate text-base font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-100 p-3 dark:bg-slate-950 sm:p-4">
          <div
            ref={captureRef}
            className="mx-auto w-full overflow-hidden rounded-xl bg-white p-4 text-slate-900 shadow-sm sm:p-6"
            style={{ fontFamily: '"Kantumruy Pro", ui-sans-serif, system-ui, sans-serif' }}
          >
            {children}
          </div>
        </div>

        <div className="pb-safe border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-5 sm:py-4">
          {error && <p className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-end sm:gap-2.5">
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('share', (el) => shareElementAsPng(el, filename, title))}
              className="col-span-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap sm:col-span-1 sm:min-h-[44px] sm:w-auto sm:shrink-0"
            >
              <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{busy === 'share' ? t.exporting : t.shareImage}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('png', (el) => downloadElementAsPng(el, filename))}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap sm:w-auto sm:shrink-0 sm:gap-2 sm:px-4"
            >
              <ImageDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{busy === 'png' ? t.exporting : t.downloadImage}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('pdf', (el) => downloadElementAsPdf(el, filename))}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap sm:w-auto sm:shrink-0 sm:gap-2 sm:px-4"
            >
              <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{busy === 'pdf' ? t.exporting : t.downloadPdf}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
