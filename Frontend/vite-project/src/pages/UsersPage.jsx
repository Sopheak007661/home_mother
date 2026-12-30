import { CheckCircle2, KeyRound, UserPlus, Users, X, XCircle } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'

export function UsersPage() {
  const { user: currentUser, isAdmin } = useAuth()
  const { t } = usePreferences()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [creating, setCreating] = useState(false)
  const [togglingUserId, setTogglingUserId] = useState(null)

  const [resetTarget, setResetTarget] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetting, setResetting] = useState(false)

  const load = useCallback(async () => {
    if (!isAdmin) return
    setLoading(true)
    setLoadError('')
    try {
      const res = await api.users()
      setUsers(res?.data || [])
    } catch (err) {
      setLoadError(getErrorMessage(err, t))
    } finally {
      setLoading(false)
    }
  }, [isAdmin, t])

  useEffect(() => {
    load()
  }, [load])

  if (!isAdmin) {
    return (
      <div className="surface-card rounded-3xl border border-amber-200 p-8 text-center dark:border-amber-900">
        <p className="text-base font-bold text-amber-800 dark:text-amber-300">{t.err403}</p>
      </div>
    )
  }

  const handleCreateViewer = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    setCreating(true)
    try {
      // Never send role from client; API enforces role = 'viewer'.
      await api.createUser({
        name: name.trim(),
        email: email.trim(),
        password,
      })
      setName('')
      setEmail('')
      setPassword('')
      load()
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setCreating(false)
    }
  }

  const handleToggleStatus = async (target) => {
    setError('')
    setNotice('')
    setTogglingUserId(target.id)
    try {
      await api.updateUserStatus(target.id, !target.is_active)
      load()
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setTogglingUserId(null)
    }
  }

  const handleResetPassword = async (e) => {
    e.preventDefault()
    if (!resetTarget) return
    setError('')
    setNotice('')
    setResetting(true)
    try {
      await api.resetUserPassword(resetTarget.id, newPassword, confirmPassword)
      setResetTarget(null)
      setNewPassword('')
      setConfirmPassword('')
      setNotice(t.passwordResetSuccess)
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-bold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <form
        onSubmit={handleCreateViewer}
        className="surface-card rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80 sm:p-6"
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300">
            <UserPlus className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.createViewer}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
              {t.fullName}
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
              {t.email}
            </label>
            <input
              type="email"
              required
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
              {t.newPassword}
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="btn-accent inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold shadow-sm disabled:opacity-60 sm:w-auto"
          >
            <UserPlus className="h-5 w-5" aria-hidden="true" />
            <span>{creating ? t.saving : t.createViewer}</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {loading ? (
          [1, 2, 3].map((i) => (
            <div
              key={i}
              className="surface-card h-24 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80"
            />
          ))
        ) : loadError ? (
          <div className="surface-card rounded-3xl border border-red-200 p-8 text-center dark:border-red-900">
            <p className="text-base font-medium text-red-700 dark:text-red-300">{loadError}</p>
            <button
              type="button"
              onClick={load}
              className="btn-accent mt-4 min-h-[50px] rounded-2xl px-6 text-base font-bold"
            >
              {t.retry}
            </button>
          </div>
        ) : (
          users.map((u) => {
            const canManage = u.role !== 'admin' && u.id !== currentUser?.id
            return (
              <div
                key={u.id}
                className="surface-card flex flex-col gap-4 rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="accent-soft-bg flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
                    <Users className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
                        {u.name}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          u.is_active
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                            : 'bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300'
                        }`}
                      >
                        {u.is_active ? (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {u.is_active ? t.active : t.disabled}
                      </span>
                    </div>
                    <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                      {u.email} · {u.role === 'admin' ? t.adminRole : t.viewerRole}
                    </p>
                  </div>
                </div>

                {canManage && (
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <button
                      type="button"
                      disabled={togglingUserId === u.id}
                      onClick={() => handleToggleStatus(u)}
                      className="min-h-[48px] w-full whitespace-nowrap rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:w-auto"
                    >
                      {togglingUserId === u.id
                        ? t.saving
                        : u.is_active
                          ? t.disableUser
                          : t.enableUser}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResetTarget(u)
                        setNewPassword('')
                        setConfirmPassword('')
                      }}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:w-auto"
                    >
                      <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.resetPassword}</span>
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleResetPassword}
            className="animate-pop-in w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="min-w-0 truncate text-lg font-bold text-slate-900 dark:text-slate-100">
                {t.resetPassword} · {resetTarget.name}
              </h3>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                aria-label={t.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                  {t.newPassword}
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                  {t.confirmPassword}
                </label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="min-h-[52px] rounded-2xl border border-slate-300 bg-slate-100 px-4 text-base font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={resetting}
                className="btn-accent min-h-[52px] rounded-2xl px-4 text-base font-bold disabled:opacity-60"
              >
                {resetting ? t.saving : t.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
