import { ImagePlus, Monitor, Smartphone, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { AppLogo } from './AppLogo'

const ALLOWED_EXT_RE = /\.(jpe?g|png|webp)$/i
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp'])
const MAX_SERVER_BYTES = 2 * 1024 * 1024

function isSupportedImageFile(file) {
  if (!file) return false
  if (ALLOWED_MIME_TYPES.has(file.type)) return true
  if (!file.type && ALLOWED_EXT_RE.test(file.name || '')) return true
  return false
}

/**
 * Center-crop and resize an uploaded image to a 512x512 PNG/JPEG on the client
 * when the original exceeds the 2 MB server limit or is very large on mobile.
 */
function prepareLogoFile(file) {
  return new Promise((resolve, reject) => {
    const needsResize = file.size > MAX_SERVER_BYTES || file.type === 'image/jpg'
    if (!needsResize) {
      resolve(file)
      return
    }

    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = () => {
      try {
        const size = 512
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          URL.revokeObjectURL(objectUrl)
          resolve(file)
          return
        }

        const srcW = img.naturalWidth || img.width || 1
        const srcH = img.naturalHeight || img.height || 1
        const crop = Math.min(srcW, srcH)
        const sx = Math.floor((srcW - crop) / 2)
        const sy = Math.floor((srcH - crop) / 2)
        ctx.drawImage(img, sx, sy, crop, crop, 0, 0, size, size)

        canvas.toBlob(
          (pngBlob) => {
            if (pngBlob && pngBlob.size <= MAX_SERVER_BYTES) {
              URL.revokeObjectURL(objectUrl)
              resolve(new File([pngBlob], 'app-logo.png', { type: 'image/png' }))
              return
            }
            canvas.toBlob(
              (jpgBlob) => {
                URL.revokeObjectURL(objectUrl)
                if (jpgBlob && jpgBlob.size <= MAX_SERVER_BYTES) {
                  resolve(new File([jpgBlob], 'app-logo.jpg', { type: 'image/jpeg' }))
                } else {
                  reject(new Error('LOGO_TOO_LARGE'))
                }
              },
              'image/jpeg',
              0.9
            )
          },
          'image/png'
        )
      } catch (err) {
        URL.revokeObjectURL(objectUrl)
        reject(err)
      }
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('LOGO_DECODE_FAILED'))
    }

    img.src = objectUrl
  })
}

/**
 * Admin-managed app profile & home screen logo manager.
 * Viewers see a clean read-only preview across desktop, phone, and app header.
 */
export function AdminLogoManager({ onSaved }) {
  const { isAdmin } = useAuth()
  const { branding, applySharedAppearance, t } = usePreferences()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError('')
    setNotice('')

    if (!isSupportedImageFile(file)) {
      setError(t.photoInvalidError)
      return
    }

    setBusy(true)
    try {
      const preparedFile = await prepareLogoFile(file)
      const formData = new FormData()
      formData.append('logo', preparedFile)

      const res = await api.uploadLogo(formData)
      if (res?.data) {
        applySharedAppearance(res.data, false)
      }
      setNotice(t.logoSavedNotice)
      onSaved?.()
    } catch (err) {
      if (err?.message === 'LOGO_TOO_LARGE' || err?.message === 'LOGO_DECODE_FAILED') {
        setError(t.photoInvalidError)
      } else {
        setError(getErrorMessage(err, t))
      }
    } finally {
      setBusy(false)
    }
  }

  const handleRemove = async () => {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      const res = await api.deleteLogo()
      if (res?.data) {
        applySharedAppearance(res.data, false)
      }
      setNotice(t.logoRemovedNotice)
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="surface-card space-y-5 rounded-3xl border border-slate-200/80 p-4 shadow-sm dark:border-slate-800/80 sm:p-6">
      <div className="flex items-start gap-3">
        <AppLogo
          alt={t.appName}
          className="h-12 w-12 shrink-0 rounded-2xl border border-slate-200/80 shadow-xs dark:border-slate-700"
        />
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.appLogoTitle}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            {isAdmin ? t.appLogoAdminHint : t.appLogoViewerHint}
          </p>
        </div>
      </div>

      {/* Live multi-device preview (Phone home screen + Desktop browser tab + App header) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-[22%] border border-slate-200/90 bg-white shadow-md dark:border-slate-700 dark:bg-slate-900">
            <AppLogo alt={t.shortAppName} className="h-full w-full" />
          </div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{t.shortAppName}</p>
          <p className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.appLogoPhonePreview}</span>
          </p>
        </div>

        <div className="flex flex-col justify-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/50">
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs dark:border-slate-700 dark:bg-slate-900">
            <AppLogo alt="" className="h-5 w-5 shrink-0 rounded-md" />
            <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
              {t.appName}
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs dark:border-slate-700 dark:bg-slate-900">
            <AppLogo alt="" className="h-8 w-8 shrink-0 rounded-lg" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                {t.shortAppName}
              </p>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {t.appLogoHeaderPreview}
              </p>
            </div>
          </div>
          <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <Monitor className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.appLogoDesktopPreview}</span>
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {isAdmin && (
        <div className="space-y-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="btn-accent inline-flex min-h-[50px] cursor-pointer items-center gap-2 rounded-2xl px-5 text-sm font-bold shadow-sm transition-transform active:scale-95">
              <ImagePlus className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{busy ? t.saving : t.appLogoUploadBtn}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                onChange={handleUpload}
                className="sr-only"
              />
            </label>

            {branding.has_app_logo && (
              <button
                type="button"
                disabled={busy}
                onClick={handleRemove}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-2xl bg-red-50 px-4 text-sm font-bold text-red-700 hover:bg-red-100 disabled:opacity-60 dark:bg-red-950/60 dark:text-red-300"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.appLogoRemoveBtn}</span>
              </button>
            )}
          </div>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t.appLogoHomeScreenNote}
          </p>
        </div>
      )}
    </section>
  )
}
