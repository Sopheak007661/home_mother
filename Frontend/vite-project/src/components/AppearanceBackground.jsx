import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api } from '../lib/api'
import { getPreset } from '../lib/appearance'
import { BackgroundEffects } from './BackgroundEffects'

/**
 * Fixed full-viewport background layer combining:
 * - personal UI-only preset / local photo / animation / dim / blur (when enabled)
 * - shared backend preset / photo fallback
 */
export function AppearanceBackground() {
  const { user } = useAuth()
  const {
    appearance,
    darkMode,
    backgroundPhotoUrl,
    setBackgroundPhotoUrl,
    personalBg,
    localPhotoUrl,
  } = usePreferences()

  const remoteUrl = user && appearance.has_background_image ? appearance.background_image_url : null

  useEffect(() => {
    if (!remoteUrl) {
      setBackgroundPhotoUrl(null)
      return undefined
    }

    const controller = new AbortController()
    let createdUrl = null

    api
      .fetchBackgroundImage(remoteUrl, controller.signal)
      .then((blob) => {
        createdUrl = URL.createObjectURL(blob)
        setBackgroundPhotoUrl(createdUrl)
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setBackgroundPhotoUrl(null)
        }
      })

    return () => {
      controller.abort()
      setBackgroundPhotoUrl(null)
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl)
      }
    }
  }, [remoteUrl, setBackgroundPhotoUrl])

  const activePresetId = personalBg.enabled ? personalBg.preset : appearance.background_preset
  const preset = getPreset(activePresetId)
  const gradientBg = darkMode ? preset.darkBg : preset.lightBg

  const showLocalPhoto = personalBg.enabled && personalBg.useLocalPhoto && Boolean(localPhotoUrl)
  const activePhotoUrl = showLocalPhoto ? localPhotoUrl : backgroundPhotoUrl
  const dimOpacity = personalBg.enabled ? Math.max(0, Math.min(80, Number(personalBg.dim) || 0)) / 100 : 0
  const blurPx = personalBg.enabled ? Math.max(0, Math.min(18, Number(personalBg.blur) || 0)) : 0
  const animationStyle = personalBg.enabled ? personalBg.animation : 'none'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-300"
      style={{ backgroundImage: gradientBg }}
    >
      {activePhotoUrl && (
        <img
          src={activePhotoUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-200"
          style={
            blurPx > 0
              ? { filter: `blur(${blurPx}px)`, transform: 'scale(1.06)' }
              : showLocalPhoto
                ? undefined
                : { filter: 'blur(2px)', transform: 'scale(1.02)' }
          }
          referrerPolicy="no-referrer"
        />
      )}

      <BackgroundEffects
        animation={animationStyle}
        speed={personalBg.speed}
        orbs={preset.accentOrbs}
        darkMode={darkMode}
      />

      {activePhotoUrl && !personalBg.enabled && (
        <div className="absolute inset-0 bg-white/60 dark:bg-slate-950/68" />
      )}

      {personalBg.enabled && dimOpacity > 0 && (
        <div
          className={`absolute inset-0 transition-opacity duration-200 ${
            darkMode ? 'bg-slate-950' : 'bg-white'
          }`}
          style={{ opacity: dimOpacity }}
        />
      )}
    </div>
  )
}
