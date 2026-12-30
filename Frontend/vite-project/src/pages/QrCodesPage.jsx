import { ImageOff, QrCode, Trash2, Upload } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'

function QrImageCard({ qr, isAdmin, onDelete, t }) {
  const [objectUrl, setObjectUrl] = useState(null)
  const [failed, setFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let createdUrl = null
    setFailed(false)
    setObjectUrl(null)

    api
      .fetchQrCodeImage(qr.image_url, controller.signal)
      .then((blob) => {
        createdUrl = URL.createObjectURL(blob)
        setObjectUrl(createdUrl)
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setFailed(true)
        }
      })

    return () => {
      controller.abort()
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl)
      }
    }
  }, [qr.image_url, reloadKey])

  return (
    <div className="surface-card animate-slide-up flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 shadow-sm dark:border-slate-800/80">
      <div className="flex aspect-square items-center justify-center bg-white/95 p-5 dark:bg-slate-950/90">
        {failed ? (
          <div className="flex flex-col items-center gap-3 text-slate-500">
            <ImageOff className="h-12 w-12" aria-hidden="true" />
            <span className="text-sm font-medium">{t.qrNotAvailable}</span>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-[44px] rounded-2xl border border-slate-300 bg-slate-100 px-4 text-sm font-bold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {t.retry}
            </button>
          </div>
        ) : objectUrl ? (
          <img
            src={objectUrl}
            alt={`${qr.name} ${qr.truck_plate}`}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full rounded-2xl object-contain"
          />
        ) : (
          <div className="h-full w-full animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
        )}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 p-4 dark:border-slate-800/80">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
            {qr.name}
          </h3>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {qr.truck_plate}
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={() => onDelete(qr)}
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-400"
            title={t.delete}
            aria-label={t.delete}
          >
            <Trash2 className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  )
}

export function QrCodesPage() {
  const { isAdmin } = useAuth()
  const { t } = usePreferences()

  const [qrCodes, setQrCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [plate, setPlate] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.qrCodes()
      setQrCodes(res?.data || [])
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  const handleUpload = async (e) => {
    e.preventDefault()
    setUploadError('')

    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError(t.qrImage)
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError(t.qrImage)
      return
    }

    const formData = new FormData()
    formData.append('name', name.trim())
    formData.append('truck_plate', plate.trim())
    formData.append('image', file)

    setUploading(true)
    try {
      await api.uploadQrCode(formData)
      setName('')
      setPlate('')
      setFile(null)
      e.target.reset()
      load()
    } catch (err) {
      setUploadError(getErrorMessage(err, t))
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.deleteQrCode(deleteTarget.id)
      setDeleteTarget(null)
      load()
    } catch (err) {
      setError(getErrorMessage(err, t))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{t.qrReadOnlyHint}</p>

      {isAdmin && (
        <form
          onSubmit={handleUpload}
          className="surface-card rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80 sm:p-6"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-700 dark:bg-violet-950/80 dark:text-violet-300">
              <QrCode className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.uploadQr}
            </h2>
          </div>

          {uploadError && (
            <div
              role="alert"
              className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              {uploadError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                {t.driverName}
              </label>
              <input
                type="text"
                required
                maxLength={255}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                {t.truckPlate}
              </label>
              <input
                type="text"
                required
                maxLength={50}
                placeholder="3A-1234"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
                className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                {t.qrImage}
              </label>
              <input
                type="file"
                required
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-600 file:mr-3 file:min-h-[48px] file:rounded-2xl file:border-0 file:bg-slate-100 file:px-4 file:text-sm file:font-bold file:text-slate-800 hover:file:bg-slate-200 dark:text-slate-300 dark:file:bg-slate-800 dark:file:text-slate-100"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="btn-accent inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold shadow-sm disabled:opacity-60 sm:w-auto"
            >
              <Upload className="h-5 w-5" aria-hidden="true" />
              <span>{uploading ? t.saving : t.uploadQr}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="surface-card h-80 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80"
            />
          ))}
        </div>
      ) : error ? (
        <div className="surface-card rounded-3xl border border-red-200 p-8 text-center dark:border-red-900">
          <p className="text-base font-medium text-red-700 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={load}
            className="btn-accent mt-4 min-h-[50px] rounded-2xl px-6 text-base font-bold"
          >
            {t.retry}
          </button>
        </div>
      ) : qrCodes.length === 0 ? (
        <div className="surface-card rounded-3xl border border-slate-200/80 p-12 text-center dark:border-slate-800/80">
          <p className="text-lg font-bold text-slate-600 dark:text-slate-400">{t.noQrCodes}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {qrCodes.map((qr) => (
            <QrImageCard
              key={qr.id}
              qr={qr}
              isAdmin={isAdmin}
              onDelete={setDeleteTarget}
              t={t}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.confirmDeleteTitle}
        message={`${t.deleteQrConfirm} (${deleteTarget?.name || ''} · ${deleteTarget?.truck_plate || ''})`}
        hint={t.confirmDeleteHint}
        confirmLabel={deleting ? t.deleting : t.delete}
        cancelLabel={t.cancel}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
