export function ConfirmDialog({
  open,
  title,
  message,
  hint,
  confirmLabel,
  cancelLabel,
  loading,
  onConfirm,
  onCancel,
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="animate-pop-in w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Clear friendly delete illustration */}
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/50">
          <svg viewBox="0 0 96 96" className="h-22 w-22" fill="none" aria-hidden="true">
            {/* Falling document */}
            <rect
              x="28"
              y="10"
              width="30"
              height="36"
              rx="6"
              transform="rotate(-10 28 10)"
              className="fill-white stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600"
              strokeWidth="2.5"
            />
            <line x1="35" y1="21" x2="51" y2="18" className="stroke-slate-300 dark:stroke-slate-500" strokeWidth="3" strokeLinecap="round" />
            <line x1="36.5" y1="29" x2="49" y2="27" className="stroke-slate-300 dark:stroke-slate-500" strokeWidth="3" strokeLinecap="round" />
            {/* Trash lid */}
            <rect x="22" y="40" width="52" height="8" rx="4" className="fill-red-500 dark:fill-red-600" />
            <rect x="38" y="34" width="20" height="7" rx="3.5" className="fill-red-600 dark:fill-red-500" />
            {/* Trash bin */}
            <path
              d="M27 50h42l-4 32a7 7 0 0 1-7 6H38a7 7 0 0 1-7-6l-4-32Z"
              className="fill-red-500/90 dark:fill-red-600/90"
            />
            <line x1="40" y1="58" x2="41.5" y2="79" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.85" />
            <line x1="48" y1="58" x2="48" y2="79" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.85" />
            <line x1="56" y1="58" x2="54.5" y2="79" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.85" />
          </svg>
        </div>

        <h3
          id="confirm-dialog-title"
          className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100"
        >
          {title}
        </h3>
        <p className="mt-2 text-base font-medium leading-relaxed text-slate-700 dark:text-slate-200">
          {message}
        </p>
        {hint && (
          <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-[52px] rounded-2xl border border-slate-300 bg-slate-100 px-4 text-base font-bold text-slate-800 transition-colors hover:bg-slate-200 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="min-h-[52px] rounded-2xl bg-red-600 px-4 text-base font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
