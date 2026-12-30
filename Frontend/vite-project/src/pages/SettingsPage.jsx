import {
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  ImagePlus,
  LogOut,
  Moon,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { AdminLogoManager } from '../components/AdminLogoManager'
import { BackgroundStudioPanel } from '../components/BackgroundStudio'
import { PWAInstallButton } from '../components/PWAInstallButton'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { ACCENT_COLORS, BACKGROUND_PRESETS, getAccent, getPreset } from '../lib/appearance'
import { formatNumber } from '../lib/format'

export function SettingsPage({ onSaved }) {
  const { user, isAdmin, exchangeRate, setExchangeRate, logout } = useAuth()
  const {
    lang,
    setLang,
    displayCurrency,
    setDisplayCurrency,
    darkMode,
    setDarkMode,
    appearance,
    backgroundPhotoUrl,
    applySharedAppearance,
    t,
  } = usePreferences()

  const [rateInput, setRateInput] = useState(exchangeRate)
  const [savingRate, setSavingRate] = useState(false)
  const [rateError, setRateError] = useState('')
  const [rateSavedMsg, setRateSavedMsg] = useState('')

  const [draftPreset, setDraftPreset] = useState(appearance.background_preset)
  const [draftAccent, setDraftAccent] = useState(appearance.accent_color)
  const [draftMode, setDraftMode] = useState(appearance.theme_mode)
  const [savingLook, setSavingLook] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [lookError, setLookError] = useState('')

  useEffect(() => {
    setRateInput(exchangeRate)
  }, [exchangeRate])

  useEffect(() => {
    setDraftPreset(appearance.background_preset)
    setDraftAccent(appearance.accent_color)
    setDraftMode(appearance.theme_mode)
  }, [appearance.background_preset, appearance.accent_color, appearance.theme_mode])

  const handleSaveRate = async (e) => {
    e.preventDefault()
    setRateError('')
    setRateSavedMsg('')
    setSavingRate(true)
    try {
      const res = await api.updateExchangeRate(rateInput.trim())
      const nextRate = res?.data?.value || rateInput.trim()
      setExchangeRate(String(nextRate))
      setRateSavedMsg(t.exchangeRateSaved)
    } catch (err) {
      setRateError(getErrorMessage(err, t))
    } finally {
      setSavingRate(false)
    }
  }

  const handleSaveLook = async () => {
    setLookError('')
    setSavingLook(true)
    try {
      const res = await api.updateAppearance({
        background_preset: draftPreset,
        accent_color: draftAccent,
        theme_mode: draftMode,
      })
      if (res?.data) {
        applySharedAppearance(res.data, true)
      }
      onSaved?.()
    } catch (err) {
      setLookError(getErrorMessage(err, t))
    } finally {
      setSavingLook(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setLookError('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setLookError(t.photoInvalidError)
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setLookError(t.photoInvalidError)
      return
    }

    const formData = new FormData()
    formData.append('image', file)

    setUploadingPhoto(true)
    try {
      const res = await api.uploadBackground(formData)
      if (res?.data) {
        applySharedAppearance(res.data, false)
      }
      onSaved?.()
    } catch (err) {
      setLookError(getErrorMessage(err, t))
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleRemovePhoto = async () => {
    setLookError('')
    setUploadingPhoto(true)
    try {
      const res = await api.deleteBackground()
      if (res?.data) {
        applySharedAppearance(res.data, false)
      }
    } catch (err) {
      setLookError(getErrorMessage(err, t))
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleResetLook = async () => {
    setLookError('')
    setSavingLook(true)
    try {
      const res = await api.resetAppearance()
      if (res?.data) {
        applySharedAppearance(res.data, true)
        setDraftPreset(res.data.background_preset)
        setDraftAccent(res.data.accent_color)
        setDraftMode(res.data.theme_mode)
      }
      onSaved?.()
    } catch (err) {
      setLookError(getErrorMessage(err, t))
    } finally {
      setSavingLook(false)
    }
  }

  const previewPreset = getPreset(draftPreset)
  const previewAccent = getAccent(draftAccent)
  const previewIsDark = draftMode === 'dark'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Admin-managed App Profile & Home Screen Logo */}
      <AdminLogoManager onSaved={onSaved} />

      {/* Personal Background, Animation & Music Studio (UI-only, available to every user) */}
      <section className="surface-card space-y-5 rounded-3xl border border-slate-200/80 p-4 shadow-sm dark:border-slate-800/80 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="accent-soft-bg flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
            <Sparkles className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.studioTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              {t.studioSubtitle}
            </p>
          </div>
        </div>

        <BackgroundStudioPanel />
      </section>

      {/* Shared Appearance & Background (synced for all users by Admin) */}
      <section className="surface-card space-y-5 rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="accent-soft-bg flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
            <Palette className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {isAdmin ? t.sharedLookAdminTitle : t.appearanceTitle}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              {isAdmin ? t.appearanceAdminHint : t.appearanceViewerHint}
            </p>
          </div>
        </div>

        {/* Live Preview Card */}
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t.previewLabel}
          </p>
          <div
            className="relative overflow-hidden rounded-3xl border border-slate-200/90 p-5 shadow-inner dark:border-slate-700"
            style={{
              backgroundImage: previewIsDark ? previewPreset.darkBg : previewPreset.lightBg,
            }}
          >
            {backgroundPhotoUrl && (
              <>
                <img
                  src={backgroundPhotoUrl}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div
                  className={`absolute inset-0 ${
                    previewIsDark ? 'bg-slate-950/68' : 'bg-white/60'
                  }`}
                />
              </>
            )}

            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div
                className={`rounded-2xl p-4 shadow-sm backdrop-blur-md ${
                  previewIsDark ? 'bg-slate-900/90 text-slate-100' : 'bg-white/92 text-slate-900'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.paid}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.unpaid}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-bold">{t.shortAppName}</p>
              </div>

              <span
                className="inline-flex min-h-[48px] items-center rounded-2xl px-5 text-sm font-bold text-white shadow-md"
                style={{ backgroundColor: previewAccent.main }}
              >
                + {t.navNewShort}
              </span>
            </div>
          </div>
        </div>

        {lookError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
          >
            {lookError}
          </div>
        )}

        {isAdmin && (
          <div className="space-y-5">
            {/* 8 Ready Backgrounds */}
            <div>
              <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                {t.presetsLabel}
              </p>
              <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                {BACKGROUND_PRESETS.slice(0, 8).map((preset) => {
                  const selected = draftPreset === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setDraftPreset(preset.id)}
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl p-1.5 transition-all ${
                        selected
                          ? 'ring-2 ring-slate-900 dark:ring-white'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="relative flex h-12 w-full items-center justify-center rounded-xl border border-slate-300/70 shadow-xs"
                        style={{ backgroundImage: preset.swatch }}
                      >
                        {selected && (
                          <Check className="h-5 w-5 text-slate-900 stroke-[3]" aria-hidden="true" />
                        )}
                      </span>
                      <span className="max-w-full truncate text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        {lang === 'km' ? preset.labelKm : preset.labelEn}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 8 Main Accent Colors */}
            <div>
              <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                {t.accentColorLabel}
              </p>
              <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                {ACCENT_COLORS.map((color) => {
                  const selected = draftAccent === color.id
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setDraftAccent(color.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl p-1.5 transition-all ${
                        selected
                          ? 'ring-2 ring-slate-900 dark:ring-white'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="flex h-12 w-full items-center justify-center rounded-xl shadow-xs"
                        style={{ backgroundColor: color.main }}
                      >
                        {selected && (
                          <Check className="h-5 w-5 text-white stroke-[3]" aria-hidden="true" />
                        )}
                      </span>
                      <span className="max-w-full truncate text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        {lang === 'km' ? color.labelKm : color.labelEn}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Light / Dark Mode */}
            <div>
              <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                {t.modeLabel}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDraftMode('light')}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 text-base font-bold transition-all ${
                    draftMode === 'light'
                      ? 'btn-accent border-transparent shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Sun className="h-5 w-5" aria-hidden="true" />
                  <span>{t.lightMode}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDraftMode('dark')}
                  className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 text-base font-bold transition-all ${
                    draftMode === 'dark'
                      ? 'btn-accent border-transparent shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <Moon className="h-5 w-5" aria-hidden="true" />
                  <span>{t.darkMode}</span>
                </button>
              </div>
            </div>

            {/* Uploaded Photo */}
            <div>
              <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
                {t.photoBackgroundLabel}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 text-base font-bold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                  <span>{uploadingPhoto ? t.saving : t.uploadPhoto}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto}
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>

                {appearance.has_background_image && (
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={handleRemovePhoto}
                    className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl bg-red-50 px-4 text-sm font-bold text-red-700 hover:bg-red-100 disabled:opacity-60 dark:bg-red-950/60 dark:text-red-300"
                  >
                    <Trash2 className="h-5 w-5" aria-hidden="true" />
                    <span>{t.removePhoto}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Save & Reset buttons */}
            <div className="flex flex-col gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800 sm:flex-row">
              <button
                type="button"
                disabled={savingLook}
                onClick={handleSaveLook}
                className="btn-accent inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold shadow-md disabled:opacity-60"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>{savingLook ? t.saving : t.saveAppearance}</span>
              </button>
              <button
                type="button"
                disabled={savingLook}
                onClick={handleResetLook}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-slate-100 px-5 text-base font-bold text-slate-800 hover:bg-slate-200 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
                <span>{t.resetAppearance}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Exchange Rate */}
      <section className="surface-card rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
            <DollarSign className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.exchangeRateLabel}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {t.exchangeRateHelp}
            </p>
          </div>
        </div>

        {rateError && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
          >
            {rateError}
          </div>
        )}
        {rateSavedMsg && (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            {rateSavedMsg}
          </div>
        )}

        {isAdmin ? (
          <form onSubmit={handleSaveRate} className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              inputMode="decimal"
              required
              pattern="^\d{1,8}(\.\d{1,2})?$"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              className="min-h-[54px] flex-1 rounded-2xl border border-slate-300 bg-white px-4 text-xl font-bold tabular-nums dark:border-slate-700 dark:bg-slate-950"
            />
            <button
              type="submit"
              disabled={savingRate}
              className="btn-accent min-h-[54px] rounded-2xl px-6 text-base font-bold shadow-sm disabled:opacity-60 whitespace-nowrap"
            >
              {savingRate ? t.saving : t.save}
            </button>
          </form>
        ) : (
          <p className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatNumber(exchangeRate, lang)} ៛
          </p>
        )}
      </section>

      {/* Personal Display Preferences */}
      <section className="surface-card rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t.displayPreferences}
        </h2>
        <div className="mt-4 space-y-4">
          <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span className="text-base font-semibold text-slate-700 dark:text-slate-300">
              {t.languageLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLang('km')}
                className={`min-h-[48px] rounded-2xl px-4 text-sm font-bold sm:px-5 ${
                  lang === 'km'
                    ? 'btn-accent'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[48px] rounded-2xl px-4 text-sm font-bold sm:px-5 ${
                  lang === 'en'
                    ? 'btn-accent'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span className="text-base font-semibold text-slate-700 dark:text-slate-300">
              {t.currencyDisplayLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDisplayCurrency('USD')}
                className={`min-h-[48px] rounded-2xl px-4 text-sm font-bold sm:px-5 ${
                  displayCurrency === 'USD'
                    ? 'btn-accent'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                USD ($)
              </button>
              <button
                type="button"
                onClick={() => setDisplayCurrency('KHR')}
                className={`min-h-[48px] rounded-2xl px-4 text-sm font-bold sm:px-5 ${
                  displayCurrency === 'KHR'
                    ? 'btn-accent'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                KHR (៛)
              </button>
            </div>
          </div>

          <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span className="text-base font-semibold text-slate-700 dark:text-slate-300">
              {t.themeLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDarkMode(false)}
                className={`min-h-[48px] rounded-2xl px-4 text-sm font-bold sm:px-5 ${
                  !darkMode
                    ? 'btn-accent'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {t.lightMode}
              </button>
              <button
                type="button"
                onClick={() => setDarkMode(true)}
                className={`min-h-[48px] rounded-2xl px-4 text-sm font-bold sm:px-5 ${
                  darkMode
                    ? 'btn-accent'
                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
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
      <section className="surface-card rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="accent-soft-bg flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.securitySummary}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t.securityNote}
            </p>
            <p className="mt-2 break-words text-sm font-semibold text-slate-700 dark:text-slate-300">
              {user?.name} · {user?.email} · {isAdmin ? t.adminRole : t.viewerRole}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 text-base font-bold text-white transition-colors hover:bg-red-700 sm:w-auto"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
          <span>{t.logout}</span>
        </button>
      </section>
    </div>
  )
}
