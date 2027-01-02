import { Music2, Pause, Play, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react'
import { usePreferences } from '../context/PreferencesContext'
import { getMusicTrack } from '../lib/appearance'

/**
 * Compact floating mini controller shown ONLY when the user has selected a background music track.
 * Sits cleanly above the mobile bottom navigation bar without blocking content.
 */
export function BackgroundMusicBar() {
  const {
    lang,
    musicPrefs,
    musicPlaying,
    toggleMusicPlayback,
    toggleMusicMute,
    openStudio,
    t,
  } = usePreferences()

  if (!musicPrefs.trackId || musicPrefs.trackId === 'off') return null

  const track = getMusicTrack(musicPrefs.trackId)
  const trackLabel =
    musicPrefs.trackId === 'custom' && musicPrefs.customTrackName
      ? musicPrefs.customTrackName
      : lang === 'km'
        ? track.labelKm
        : track.labelEn

  return (
    <div
      className="fixed bottom-[82px] right-3 z-20 flex max-w-[calc(100vw-24px)] items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/92 p-1.5 shadow-lg backdrop-blur-md dark:border-slate-700/90 dark:bg-slate-900/90 md:bottom-4 md:right-4"
      role="region"
      aria-label={t.studioMusicTab}
    >
      <button
        type="button"
        onClick={toggleMusicPlayback}
        className="btn-accent inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs transition-transform active:scale-95"
        aria-label={musicPlaying ? t.musicPause : t.musicPlay}
        title={musicPlaying ? t.musicPause : t.musicPlay}
      >
        {musicPlaying ? (
          <Pause className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={() => openStudio('music')}
        className="flex min-w-0 max-w-[140px] items-center gap-1.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 sm:max-w-[180px]"
        title={t.openStudio}
      >
        <Music2 className="accent-text h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
          {trackLabel}
        </span>
      </button>

      <button
        type="button"
        onClick={toggleMusicMute}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label={musicPrefs.muted ? t.musicUnmute : t.musicMute}
        title={musicPrefs.muted ? t.musicUnmute : t.musicMute}
      >
        {musicPrefs.muted ? (
          <VolumeX className="h-4 w-4 text-rose-500" aria-hidden="true" />
        ) : (
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={() => openStudio('backgrounds')}
        className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 sm:inline-flex"
        aria-label={t.openStudio}
        title={t.openStudio}
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
