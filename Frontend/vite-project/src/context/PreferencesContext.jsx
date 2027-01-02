import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { ambientAudio } from '../lib/ambientAudio'
import { api } from '../lib/api'
import {
  DEFAULT_APPEARANCE,
  DEFAULT_MUSIC_PREFS,
  DEFAULT_PERSONAL_BG,
  applyAccentVariables,
} from '../lib/appearance'
import { DEFAULT_BRANDING, applyBrandingToDocument } from '../lib/branding'
import { TRANSLATIONS } from '../lib/i18n'
import { loadLocalMedia, removeLocalMedia, saveLocalMedia } from '../lib/localMediaStore'

const PreferencesContext = createContext(null)

const LOCAL_PHOTO_KEY = 'personal_bg_photo'
const LOCAL_AUDIO_KEY = 'personal_bg_audio'

function readPref(key, fallback) {
  try {
    const value = window.localStorage.getItem(key)
    return value ?? fallback
  } catch {
    return fallback
  }
}

function readJsonPref(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      return { ...fallback, ...parsed }
    }
    return fallback
  } catch {
    return fallback
  }
}

function writePref(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function PreferencesProvider({ children }) {
  const [lang, setLangState] = useState(() => (readPref('hm_lang', 'km') === 'en' ? 'en' : 'km'))
  const [displayCurrency, setDisplayCurrencyState] = useState(() =>
    readPref('hm_currency', 'USD') === 'KHR' ? 'KHR' : 'USD'
  )
  const [darkMode, setDarkModeState] = useState(() => {
    const stored = readPref('hm_theme', '')
    if (stored === 'dark') return true
    if (stored === 'light') return false
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  })
  const [appearance, setAppearanceState] = useState(DEFAULT_APPEARANCE)
  const [branding, setBrandingState] = useState(() =>
    readJsonPref('hm_branding', DEFAULT_BRANDING)
  )
  const [backgroundPhotoUrl, setBackgroundPhotoUrl] = useState(null)

  // Personal UI-only Background Studio preferences (stored locally per browser)
  const [personalBg, setPersonalBgState] = useState(() =>
    readJsonPref('hm_personal_bg', DEFAULT_PERSONAL_BG)
  )
  const [localPhotoUrl, setLocalPhotoUrl] = useState(null)
  const localPhotoUrlRef = useRef(null)

  // Personal UI-only Background Music state (Web Audio synth + local audio file)
  const [musicPrefs, setMusicPrefsState] = useState(() =>
    readJsonPref('hm_music_prefs', DEFAULT_MUSIC_PREFS)
  )
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [hasCustomAudio, setHasCustomAudio] = useState(false)
  const localAudioUrlRef = useRef(null)

  // Studio quick drawer modal state
  const [studioOpen, setStudioOpen] = useState(false)
  const [studioTab, setStudioTab] = useState('backgrounds')

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = TRANSLATIONS[lang].appName
    writePref('hm_lang', lang)
  }, [lang])

  useEffect(() => {
    writePref('hm_currency', displayCurrency)
  }, [displayCurrency])

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    writePref('hm_theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    applyAccentVariables(appearance.accent_color, darkMode)
  }, [appearance.accent_color, darkMode])

  useEffect(() => {
    applyBrandingToDocument(branding)
    writePref('hm_branding', JSON.stringify(branding))
  }, [branding])

  // Fetch public read-only branding logo on startup so login screen, desktop tabs,
  // Android Chrome, and iOS Safari home screen icons stay current.
  useEffect(() => {
    let active = true
    api
      .branding()
      .then((res) => {
        if (!active || !res?.data) return
        setBrandingState({
          ...DEFAULT_BRANDING,
          ...res.data,
        })
      })
      .catch(() => {
        // Keep cached or default logo if API is unreachable
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    writePref('hm_personal_bg', JSON.stringify(personalBg))
  }, [personalBg])

  useEffect(() => {
    writePref('hm_music_prefs', JSON.stringify(musicPrefs))
  }, [musicPrefs])

  useEffect(() => {
    ambientAudio.setVolume(musicPrefs.volume, musicPrefs.muted)
  }, [musicPrefs.volume, musicPrefs.muted])

  useEffect(() => {
    ambientAudio.setLoop(musicPrefs.loop)
  }, [musicPrefs.loop])

  // Restore locally saved photo & custom audio from IndexedDB (client-only)
  useEffect(() => {
    let active = true
    loadLocalMedia(LOCAL_PHOTO_KEY).then((entry) => {
      if (!active || !entry?.blob) return
      const url = URL.createObjectURL(entry.blob)
      localPhotoUrlRef.current = url
      setLocalPhotoUrl(url)
    })
    loadLocalMedia(LOCAL_AUDIO_KEY).then((entry) => {
      if (!active || !entry?.blob) return
      const url = URL.createObjectURL(entry.blob)
      localAudioUrlRef.current = url
      ambientAudio.setCustomAudioUrl(url)
      setHasCustomAudio(true)
      if (entry.meta?.name) {
        setMusicPrefsState((prev) =>
          prev.customTrackName ? prev : { ...prev, customTrackName: entry.meta.name }
        )
      }
    })
    return () => {
      active = false
      if (localPhotoUrlRef.current) {
        URL.revokeObjectURL(localPhotoUrlRef.current)
        localPhotoUrlRef.current = null
      }
      if (localAudioUrlRef.current) {
        URL.revokeObjectURL(localAudioUrlRef.current)
        localAudioUrlRef.current = null
      }
      ambientAudio.stop()
    }
  }, [])

  const applyBranding = useCallback((next) => {
    if (!next) return
    setBrandingState({
      ...DEFAULT_BRANDING,
      ...next,
    })
  }, [])

  const applySharedAppearance = useCallback((next, syncTheme = true) => {
    if (!next) return
    const merged = {
      ...DEFAULT_APPEARANCE,
      ...next,
    }
    setAppearanceState(merged)
    if (syncTheme && (merged.theme_mode === 'dark' || merged.theme_mode === 'light')) {
      setDarkModeState(merged.theme_mode === 'dark')
    }
    if (Object.prototype.hasOwnProperty.call(next, 'has_app_logo')) {
      setBrandingState({
        has_app_logo: Boolean(next.has_app_logo),
        app_logo_version: Number(next.app_logo_version) || 0,
        app_logo_url: next.app_logo_url || null,
        urls: next.app_logo_urls || next.urls || null,
      })
    }
  }, [])

  const updatePersonalBg = useCallback((patch) => {
    setPersonalBgState((prev) => ({ ...prev, ...patch }))
  }, [])

  const resetPersonalBg = useCallback(() => {
    setPersonalBgState(DEFAULT_PERSONAL_BG)
  }, [])

  const saveLocalPhoto = useCallback(async (file) => {
    if (localPhotoUrlRef.current) {
      URL.revokeObjectURL(localPhotoUrlRef.current)
    }
    const url = URL.createObjectURL(file)
    localPhotoUrlRef.current = url
    setLocalPhotoUrl(url)
    setPersonalBgState((prev) => ({ ...prev, enabled: true, useLocalPhoto: true }))
    await saveLocalMedia(LOCAL_PHOTO_KEY, file, { name: file.name, type: file.type })
  }, [])

  const removeLocalPhoto = useCallback(async () => {
    if (localPhotoUrlRef.current) {
      URL.revokeObjectURL(localPhotoUrlRef.current)
      localPhotoUrlRef.current = null
    }
    setLocalPhotoUrl(null)
    setPersonalBgState((prev) => ({ ...prev, useLocalPhoto: false }))
    await removeLocalMedia(LOCAL_PHOTO_KEY)
  }, [])

  const selectMusicTrack = useCallback(
    async (trackId) => {
      if (trackId === 'off') {
        ambientAudio.stop()
        setMusicPlaying(false)
        setMusicPrefsState((prev) => ({ ...prev, trackId: 'off' }))
        return
      }
      if (musicPrefs.trackId === trackId && musicPlaying) {
        ambientAudio.pause()
        setMusicPlaying(false)
        return
      }
      setMusicPrefsState((prev) => ({ ...prev, trackId }))
      ambientAudio.setVolume(musicPrefs.volume, musicPrefs.muted)
      ambientAudio.setLoop(musicPrefs.loop)
      const started = await ambientAudio.play(trackId)
      setMusicPlaying(started)
    },
    [musicPrefs.trackId, musicPrefs.volume, musicPrefs.muted, musicPrefs.loop, musicPlaying]
  )

  const toggleMusicPlayback = useCallback(async () => {
    if (musicPrefs.trackId === 'off') return
    if (musicPlaying) {
      ambientAudio.pause()
      setMusicPlaying(false)
    } else {
      ambientAudio.setVolume(musicPrefs.volume, musicPrefs.muted)
      ambientAudio.setLoop(musicPrefs.loop)
      const started = await ambientAudio.play(musicPrefs.trackId)
      setMusicPlaying(started)
    }
  }, [musicPrefs.trackId, musicPrefs.volume, musicPrefs.muted, musicPrefs.loop, musicPlaying])

  const setMusicVolume = useCallback((vol) => {
    const clamped = Math.max(0, Math.min(1, Number(vol) || 0))
    setMusicPrefsState((prev) => ({
      ...prev,
      volume: clamped,
      muted: clamped === 0 ? true : false,
    }))
  }, [])

  const toggleMusicMute = useCallback(() => {
    setMusicPrefsState((prev) => ({ ...prev, muted: !prev.muted }))
  }, [])

  const toggleMusicLoop = useCallback(() => {
    setMusicPrefsState((prev) => ({ ...prev, loop: !prev.loop }))
  }, [])

  const saveCustomAudio = useCallback(
    async (file) => {
      if (localAudioUrlRef.current) {
        URL.revokeObjectURL(localAudioUrlRef.current)
      }
      const url = URL.createObjectURL(file)
      localAudioUrlRef.current = url
      ambientAudio.setCustomAudioUrl(url)
      setHasCustomAudio(true)
      const displayName = file.name.replace(/\.[^/.]+$/, '')
      setMusicPrefsState((prev) => ({
        ...prev,
        trackId: 'custom',
        customTrackName: displayName,
        muted: false,
      }))
      await saveLocalMedia(LOCAL_AUDIO_KEY, file, { name: displayName, type: file.type })
      ambientAudio.setVolume(musicPrefs.volume, false)
      ambientAudio.setLoop(musicPrefs.loop)
      const started = await ambientAudio.play('custom')
      setMusicPlaying(started)
    },
    [musicPrefs.volume, musicPrefs.loop]
  )

  const removeCustomAudio = useCallback(async () => {
    if (musicPrefs.trackId === 'custom') {
      ambientAudio.stop()
      setMusicPlaying(false)
      setMusicPrefsState((prev) => ({ ...prev, trackId: 'off', customTrackName: '' }))
    } else {
      setMusicPrefsState((prev) => ({ ...prev, customTrackName: '' }))
    }
    ambientAudio.setCustomAudioUrl(null)
    if (localAudioUrlRef.current) {
      URL.revokeObjectURL(localAudioUrlRef.current)
      localAudioUrlRef.current = null
    }
    setHasCustomAudio(false)
    await removeLocalMedia(LOCAL_AUDIO_KEY)
  }, [musicPrefs.trackId])

  const openStudio = useCallback((initialTab = 'backgrounds') => {
    setStudioTab(initialTab)
    setStudioOpen(true)
  }, [])

  const closeStudio = useCallback(() => {
    setStudioOpen(false)
  }, [])

  const value = useMemo(
    () => ({
      lang,
      setLang: (next) => setLangState(next === 'en' ? 'en' : 'km'),
      toggleLang: () => setLangState((prev) => (prev === 'km' ? 'en' : 'km')),
      displayCurrency,
      setDisplayCurrency: (next) => setDisplayCurrencyState(next === 'KHR' ? 'KHR' : 'USD'),
      toggleCurrency: () => setDisplayCurrencyState((prev) => (prev === 'USD' ? 'KHR' : 'USD')),
      darkMode,
      setDarkMode: setDarkModeState,
      toggleDarkMode: () => setDarkModeState((prev) => !prev),
      appearance,
      setAppearance: setAppearanceState,
      branding,
      applyBranding,
      backgroundPhotoUrl,
      setBackgroundPhotoUrl,
      applySharedAppearance,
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
      studioOpen,
      studioTab,
      openStudio,
      closeStudio,
      t: TRANSLATIONS[lang],
    }),
    [
      lang,
      displayCurrency,
      darkMode,
      appearance,
      branding,
      applyBranding,
      backgroundPhotoUrl,
      applySharedAppearance,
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
      studioOpen,
      studioTab,
      openStudio,
      closeStudio,
    ]
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}
