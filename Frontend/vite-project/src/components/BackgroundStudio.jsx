import {
  Check,
  ImagePlus,
  Music2,
  Palette,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import {
  ANIMATION_SPEEDS,
  ANIMATION_STYLES,
  BACKGROUND_CATEGORIES,
  BACKGROUND_PRESETS,
  MUSIC_TRACKS,
  getMusicTrack,
  getPreset,
} from '../lib/appearance'
import { BackgroundEffects } from './BackgroundEffects'

/**
 * Interactive UI-only Background & Ambient Music Studio.
 * Works completely client-side (localStorage + IndexedDB) for every user.
 */
export function BackgroundStudioPanel({ initialTab = 'backgrounds', compact = false }) {
  const {
    lang,
    darkMode,
    appearance,
    personalBg,
    updatePersonalBg,
    resetPersonalBg,
    localPhotoUrl,
    saveLocalPhoto,
    removeLocalPhoto,
    musicPrefs,
    musicPlaying,
    selectMusicTrack,
    toggleMusicPlayback,
    setMusicVolume,
    toggleMusicMute,
    toggleMusicLoop,
    saveCustomAudio,
    removeCustomAudio,
    hasCustomAudio,
    t,
  } = usePreferences()

  const [tab, setTab] = useState(initialTab)
  const [category, setCategory] = useState('all')
  const [mediaError, setMediaError] = useState('')
  const [busyPhoto, setBusyPhoto] = useState(false)
  const [busyAudio, setBusyAudio] = useState(false)

  const activePreset = getPreset(personalBg.enabled ? personalBg.preset : appearance.background_preset)
  const previewBg = darkMode ? activePreset.darkBg : activePreset.lightBg
  const showPhoto = personalBg.enabled && personalBg.useLocalPhoto && Boolean(localPhotoUrl)
  const dimOpacity = personalBg.enabled ? Math.max(0, Math.min(80, Number(personalBg.dim) || 0)) / 100 : 0
  const blurPx = personalBg.enabled ? Math.max(0, Math.min(18, Number(personalBg.blur) || 0)) : 0

  const filteredPresets =
    category === 'all'
      ? BACKGROUND_PRESETS
      : BACKGROUND_PRESETS.filter((p) => p.category === category)

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMediaError('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMediaError(t.photoInvalidError)
      return
    }
    if (file.size > 6 * 1024 * 1024) {
      setMediaError(t.localPhotoTooLarge)
      return
    }
    setBusyPhoto(true)
    try {
      await saveLocalPhoto(file)
    } finally {
      setBusyPhoto(false)
    }
  }

  const handleAudioUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMediaError('')
    const okType =
      file.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|webm)$/i.test(file.name)
    if (!okType) {
      setMediaError(t.audioInvalidError)
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      setMediaError(t.audioTooLargeError)
      return
    }
    setBusyAudio(true)
    try {
      await saveCustomAudio(file)
    } finally {
      setBusyAudio(false)
    }
  }

  const currentTrackObj = getMusicTrack(musicPrefs.trackId)
  const activeTrackLabel =
    musicPrefs.trackId === 'custom' && musicPrefs.customTrackName
      ? musicPrefs.customTrackName
      : lang === 'km'
        ? currentTrackObj.labelKm
        : currentTrackObj.labelEn

  return (
    <div className="space-y-5">
      {/* Live Animated Preview Window */}
      <div
        className={`relative overflow-hidden rounded-3xl border border-slate-200/90 shadow-inner dark:border-slate-700/90 ${
          compact ? 'h-36 sm:h-40' : 'h-44 sm:h-48'
        }`}
        style={{ backgroundImage: previewBg }}
      >
        {showPhoto && (
          <img
            src={localPhotoUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={blurPx > 0 ? { filter: `blur(${blurPx}px)`, transform: 'scale(1.06)' } : undefined}
            referrerPolicy="no-referrer"
          />
        )}

        <BackgroundEffects
          animation={personalBg.enabled ? personalBg.animation : 'none'}
          speed={personalBg.speed}
          orbs={activePreset.accentOrbs}
          darkMode={darkMode}
          compact
        />

        {personalBg.enabled && dimOpacity > 0 && (
          <div
            className={`absolute inset-0 ${darkMode ? 'bg-slate-950' : 'bg-white'}`}
            style={{ opacity: dimOpacity }}
          />
        )}

        <div className="relative flex h-full flex-col justify-between p-4">
          <div className="flex items-start justify-between gap-2">
            <div
              className={`max-w-[70%] rounded-2xl px-3.5 py-2.5 shadow-sm backdrop-blur-md ${
                darkMode ? 'bg-slate-900/86 text-slate-100' : 'bg-white/88 text-slate-900'
              }`}
            >
              <p className="truncate text-sm font-bold">
                {lang === 'km' ? activePreset.labelKm : activePreset.labelEn}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {personalBg.enabled
                  ? `${t.studioPersonalActive} · ${
                      ANIMATION_STYLES.find((a) => a.id === personalBg.animation)?.[
                        lang === 'km' ? 'labelKm' : 'labelEn'
                      ] || t.animNone
                    }`
                  : t.studioUsingDefault}
              </p>
            </div>

            {personalBg.enabled && (
              <button
                type="button"
                onClick={resetPersonalBg}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-white/88 px-3 text-xs font-bold text-slate-800 shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:bg-slate-900/86 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.studioResetLocal}</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span
              className={`truncate rounded-xl px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${
                darkMode ? 'bg-slate-900/75 text-slate-200' : 'bg-white/80 text-slate-700'
              }`}
            >
              {t.musicNowLabel}: {activeTrackLabel}
            </span>

            {musicPrefs.trackId !== 'off' && (
              <button
                type="button"
                onClick={toggleMusicPlayback}
                className="btn-accent inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-md transition-transform active:scale-95"
                aria-label={musicPlaying ? t.musicPause : t.musicPlay}
              >
                {musicPlaying ? (
                  <Pause className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {mediaError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {mediaError}
        </div>
      )}

      {/* Segmented Studio Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-800/80">
        {[
          { id: 'backgrounds', label: t.studioBgTab, Icon: Palette },
          { id: 'animation', label: t.studioAnimTab, Icon: Sparkles },
          { id: 'music', label: t.studioMusicTab, Icon: Music2 },
        ].map(({ id, label, Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold whitespace-nowrap transition-all sm:text-sm ${
                active
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: BACKGROUNDS (20 curated choices + local custom photo) */}
      {tab === 'backgrounds' && (
        <div className="space-y-5">
          {/* Category Filter Bar */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {BACKGROUND_CATEGORIES.map((cat) => {
              const active = category === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-bold transition-colors ${
                    active
                      ? 'btn-accent shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {lang === 'km' ? cat.labelKm : cat.labelEn}
                </button>
              )
            })}
          </div>

          {/* Curated Preset Grid */}
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
            {filteredPresets.map((preset) => {
              const selected =
                personalBg.enabled && !personalBg.useLocalPhoto && personalBg.preset === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setMediaError('')
                    updatePersonalBg({ enabled: true, preset: preset.id, useLocalPhoto: false })
                  }}
                  className={`group flex min-w-0 flex-col items-center gap-1.5 rounded-2xl p-1.5 transition-all ${
                    selected
                      ? 'bg-slate-100 ring-2 ring-[var(--accent)] dark:bg-slate-800'
                      : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span
                    className="relative flex h-12 w-full items-center justify-center rounded-xl border border-slate-300/60 shadow-xs transition-transform group-hover:scale-[1.03] dark:border-slate-700"
                    style={{ backgroundImage: preset.swatch }}
                  >
                    {selected && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/75 text-white">
                        <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                      </span>
                    )}
                  </span>
                  <span className="max-w-full truncate text-[11px] font-bold text-slate-700 dark:text-slate-200">
                    {lang === 'km' ? preset.labelKm : preset.labelEn}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Local Custom Photo Controls */}
          <div className="border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
              {t.studioCustomPhotoTitle}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{busyPhoto ? t.saving : t.studioUploadLocalPhoto}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busyPhoto}
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>

              {localPhotoUrl && (
                <>
                  <button
                    type="button"
                    onClick={() => updatePersonalBg({ enabled: true, useLocalPhoto: true })}
                    className={`inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-4 text-sm font-bold ${
                      personalBg.enabled && personalBg.useLocalPhoto
                        ? 'btn-accent'
                        : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t.studioUsePhoto}</span>
                  </button>
                  <button
                    type="button"
                    onClick={removeLocalPhoto}
                    className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-red-50 px-3.5 text-sm font-bold text-red-700 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>{t.removePhoto}</span>
                  </button>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {t.studioLocalOnlyNote}
            </p>
          </div>

          {/* Readability Scrim & Blur Sliders */}
          <div className="grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-4 dark:border-slate-800 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {t.studioDimLabel}
                </span>
                <span className="font-bold tabular-nums text-slate-500 dark:text-slate-400">
                  {personalBg.enabled ? personalBg.dim : 0}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={75}
                value={personalBg.enabled ? personalBg.dim : 0}
                onChange={(e) =>
                  updatePersonalBg({ enabled: true, dim: Number(e.target.value) })
                }
                className="studio-slider w-full"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {t.studioBlurLabel}
                </span>
                <span className="font-bold tabular-nums text-slate-500 dark:text-slate-400">
                  {personalBg.enabled ? personalBg.blur : 0}px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                value={personalBg.enabled ? personalBg.blur : 0}
                onChange={(e) =>
                  updatePersonalBg({ enabled: true, blur: Number(e.target.value) })
                }
                className="studio-slider w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANIMATIONS */}
      {tab === 'animation' && (
        <div className="space-y-5">
          <div>
            <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
              {t.studioAnimStyleLabel}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ANIMATION_STYLES.map((style) => {
                const selected = personalBg.enabled
                  ? personalBg.animation === style.id
                  : style.id === 'none'
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => updatePersonalBg({ enabled: true, animation: style.id })}
                    className={`group flex flex-col overflow-hidden rounded-2xl border transition-all ${
                      selected
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent-ring)]'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  >
                    <div
                      className="relative h-14 w-full overflow-hidden"
                      style={{ backgroundImage: previewBg }}
                    >
                      <BackgroundEffects
                        animation={style.id}
                        speed={personalBg.speed}
                        orbs={activePreset.accentOrbs}
                        darkMode={darkMode}
                        compact
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 bg-white px-2.5 py-2 dark:bg-slate-900">
                      <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                        {lang === 'km' ? style.labelKm : style.labelEn}
                      </span>
                      {selected && (
                        <Check className="accent-text h-3.5 w-3.5 shrink-0 stroke-[3]" aria-hidden="true" />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
              {t.studioAnimSpeedLabel}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {ANIMATION_SPEEDS.map((sp) => {
                const active = personalBg.speed === sp.id
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => updatePersonalBg({ enabled: true, speed: sp.id })}
                    className={`min-h-[46px] rounded-2xl text-sm font-bold transition-colors ${
                      active
                        ? 'btn-accent shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {lang === 'km' ? sp.labelKm : sp.labelEn}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: BACKGROUND MUSIC */}
      {tab === 'music' && (
        <div className="space-y-5">
          {/* Volume & Transport Bar */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4 dark:border-slate-700/80 dark:bg-slate-800/50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  disabled={musicPrefs.trackId === 'off'}
                  onClick={toggleMusicPlayback}
                  className="btn-accent inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm transition-transform active:scale-95 disabled:opacity-45"
                  aria-label={musicPlaying ? t.musicPause : t.musicPlay}
                >
                  {musicPlaying ? (
                    <Pause className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Play className="h-5 w-5 translate-x-[1px]" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                    {activeTrackLabel}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {musicPlaying ? t.musicPlayingState : t.musicPausedState}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMusicMute}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  aria-label={musicPrefs.muted ? t.musicUnmute : t.musicMute}
                >
                  {musicPrefs.muted ? (
                    <VolumeX className="h-5 w-5 text-rose-500" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleMusicLoop}
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                    musicPrefs.loop
                      ? 'btn-accent border-transparent'
                      : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                  aria-label={t.musicLoop}
                  title={t.musicLoop}
                >
                  <Repeat className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="shrink-0 text-xs font-bold text-slate-600 dark:text-slate-300">
                {t.musicVolume}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={musicPrefs.muted ? 0 : Math.round((musicPrefs.volume || 0) * 100)}
                onChange={(e) => setMusicVolume(Number(e.target.value) / 100)}
                className="studio-slider flex-1"
                aria-label={t.musicVolume}
              />
              <span className="w-10 shrink-0 text-right text-xs font-bold tabular-nums text-slate-600 dark:text-slate-300">
                {musicPrefs.muted ? 0 : Math.round((musicPrefs.volume || 0) * 100)}%
              </span>
            </div>
          </div>

          {/* Built-in Ambient Tracks */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {MUSIC_TRACKS.filter((tr) => tr.id !== 'custom').map((track) => {
              const selected = musicPrefs.trackId === track.id
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => selectMusicTrack(track.id)}
                  className={`flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                      {lang === 'km' ? track.labelKm : track.labelEn}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {lang === 'km' ? track.descKm : track.descEn}
                    </p>
                  </div>
                  {selected && (
                    <span className="accent-text shrink-0">
                      {musicPlaying && track.id !== 'off' ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                      )}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Custom Local Audio Upload */}
          <div className="border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <p className="mb-2.5 text-sm font-bold text-slate-800 dark:text-slate-200">
              {t.musicCustomTitle}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                <Upload className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{busyAudio ? t.saving : t.musicUploadBtn}</span>
                <input
                  type="file"
                  accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac"
                  disabled={busyAudio}
                  onChange={handleAudioUpload}
                  className="sr-only"
                />
              </label>

              {hasCustomAudio && (
                <>
                  <button
                    type="button"
                    onClick={() => selectMusicTrack('custom')}
                    className={`inline-flex min-h-[46px] max-w-full items-center gap-2 rounded-2xl px-4 text-sm font-bold ${
                      musicPrefs.trackId === 'custom'
                        ? 'btn-accent'
                        : 'border border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <Music2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="max-w-[160px] truncate">
                      {musicPrefs.customTrackName || t.musicCustomTrackFallback}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={removeCustomAudio}
                    className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-red-50 px-3.5 text-sm font-bold text-red-700 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>{t.delete}</span>
                  </button>
                </>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {t.studioLocalOnlyNote}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export function BackgroundStudioModal() {
  const { studioOpen, studioTab, closeStudio, t } = usePreferences()
  if (!studioOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.studioTitle}
      onClick={closeStudio}
    >
      <div
        className="animate-slide-up flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="accent-soft-bg flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.studioTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeStudio}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="pb-safe flex-1 overflow-y-auto p-4 sm:p-6">
          <BackgroundStudioPanel key={studioTab} initialTab={studioTab} compact />
        </div>
      </div>
    </div>
  )
}
