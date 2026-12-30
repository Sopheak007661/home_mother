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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 p-4 dark:bg-slate-950">
          <div
            ref={captureRef}
            className="mx-auto w-full rounded-lg bg-white p-6 text-slate-900 shadow-sm"
            style={{ fontFamily: '"Kantumruy Pro", ui-sans-serif, system-ui, sans-serif' }}
          >
            {children}
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-4 dark:border-slate-800">
          {error && <p className="mb-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('share', (el) => shareElementAsPng(el, filename, title))}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>{busy === 'share' ? t.exporting : t.shareImage}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('png', (el) => downloadElementAsPng(el, filename))}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <ImageDown className="h-4 w-4" aria-hidden="true" />
              <span>{busy === 'png' ? t.exporting : t.downloadImage}</span>
            </button>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction('pdf', (el) => downloadElementAsPdf(el, filename))}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>{busy === 'pdf' ? t.exporting : t.downloadPdf}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
