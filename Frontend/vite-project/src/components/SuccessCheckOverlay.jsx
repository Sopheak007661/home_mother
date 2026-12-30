import { useEffect } from 'react'

export function SuccessCheckOverlay({ open, title, subtitle, doneLabel, onClose }) {
  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => {
      onClose?.()
    }, 2200)
    return () => window.clearTimeout(timer)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="status"
      aria-live="polite"
      onClick={onClose}
    >
      <div
        className="animate-pop-in w-full max-w-xs rounded-3xl border border-emerald-200 bg-white p-7 text-center shadow-2xl dark:border-emerald-800/70 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/80">
          <svg
            viewBox="0 0 52 52"
            className="h-14 w-14 text-emerald-600 dark:text-emerald-400"
            fill="none"
            aria-hidden="true"
          >
            <path
              className="animate-check-draw"
              d="M14 27.5L22.5 36L39 17"
              stroke="currentColor"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h3 className="mt-5 text-2xl font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        {subtitle && (
          <p className="mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {subtitle}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[52px] w-full rounded-2xl bg-emerald-600 px-5 text-base font-bold text-white transition-colors hover:bg-emerald-700"
        >
          {doneLabel}
        </button>
      </div>
    </div>
  )
}
