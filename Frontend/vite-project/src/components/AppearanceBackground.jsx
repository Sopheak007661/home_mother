import { useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api } from '../lib/api'
import { getPreset } from '../lib/appearance'

/**
 * Fixed full-viewport background layer showing either the authenticated custom photo
 * (fetched via cookies/CSRF, never cached in SW) or the selected ready gradient preset.
 * Always pairs with a soft readability scrim over uploaded photos.
 */
export function AppearanceBackground() {
  const { user } = useAuth()
  const { appearance, darkMode, backgroundPhotoUrl, setBackgroundPhotoUrl } = usePreferences()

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

  const preset = getPreset(appearance.background_preset)
  const gradientBg = darkMode ? preset.darkBg : preset.lightBg

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-300"
      style={{ backgroundImage: gradientBg }}
    >
      {backgroundPhotoUrl && (
        <>
          <img
            src={backgroundPhotoUrl}
            alt=""
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] dark:bg-slate-950/68" />
        </>
      )}
    </div>
  )
}
