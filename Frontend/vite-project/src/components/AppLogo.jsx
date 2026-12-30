import { useState } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { DEFAULT_LOGO_SRC, resolveLogoSrc } from '../lib/branding'

/**
 * Shared profile/app logo component displaying the admin-managed logo across
 * header, sidebar, login screen, loading screen, and shareable invoice cards.
 * Gracefully falls back to /icon.svg if missing or unreachable.
 */
export function AppLogo({
  alt = '',
  className = 'h-10 w-10 rounded-2xl',
  srcOverride = null,
}) {
  const { branding } = usePreferences()
  const [failedSrc, setFailedSrc] = useState(null)

  const targetSrc = srcOverride || resolveLogoSrc(branding)
  const effectiveSrc = failedSrc === targetSrc ? DEFAULT_LOGO_SRC : targetSrc
  const isCustom = effectiveSrc !== DEFAULT_LOGO_SRC

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      className={`${className} ${isCustom ? 'object-cover bg-white dark:bg-slate-900' : ''}`}
      referrerPolicy="no-referrer"
      onError={() => {
        if (targetSrc !== DEFAULT_LOGO_SRC) {
          setFailedSrc(targetSrc)
        }
      }}
    />
  )
}
