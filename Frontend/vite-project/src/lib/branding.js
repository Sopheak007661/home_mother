import { resolveApiUrl } from './api'

export const DEFAULT_LOGO_SRC = '/default-logo.png'

export const DEFAULT_BRANDING = {
  has_app_logo: false,
  app_logo_version: 0,
  app_logo_url: null,
  urls: null,
}

/**
 * Safely allow only relative API paths or http(s) URLs.
 */
export function isSafeLogoUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false
  if (url.startsWith('/')) return true
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function resolveLogoSrc(branding) {
  if (branding?.has_app_logo && isSafeLogoUrl(branding.app_logo_url)) {
    return resolveApiUrl(branding.app_logo_url)
  }
  return DEFAULT_LOGO_SRC
}

function setLinkHref(selector, rel, href, extra = {}) {
  let el = document.querySelector(selector)
  if (!el) {
    el = document.createElement('link')
    el.rel = rel
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
  Object.entries(extra).forEach(([key, val]) => {
    if (val === null || val === undefined) {
      el.removeAttribute(key)
    } else {
      el.setAttribute(key, val)
    }
  })
}

/**
 * Synchronize <link rel="icon">, <link rel="apple-touch-icon">, and <link rel="manifest">
 * with the admin-managed logo so desktop tabs, iOS Safari, and Android Chrome home screens
 * all reflect the active branding.
 */
export function applyBrandingToDocument(branding) {
  if (typeof document === 'undefined') return

  const hasCustom = Boolean(branding?.has_app_logo && branding?.urls)
  if (hasCustom) {
    const icon64 = resolveApiUrl(branding.urls.icon_64 || branding.app_logo_url)
    const icon180 = resolveApiUrl(branding.urls.icon_180 || branding.app_logo_url)
    const manifestUrl = resolveApiUrl(
      `/api/branding/manifest.webmanifest?v=${encodeURIComponent(String(branding.app_logo_version || 0))}&origin=${encodeURIComponent(window.location.origin)}`
    )

    if (isSafeLogoUrl(icon64)) {
      setLinkHref('link[rel="icon"]', 'icon', icon64, { type: 'image/png', sizes: '64x64' })
    }
    if (isSafeLogoUrl(icon180)) {
      setLinkHref('link[rel="apple-touch-icon"]', 'apple-touch-icon', icon180, {
        sizes: '180x180',
      })
    }
    setLinkHref('link[rel="manifest"]', 'manifest', manifestUrl, { crossorigin: 'anonymous' })
    return
  }

  setLinkHref('link[rel="icon"]', 'icon', '/favicon-64x64.png?v=2', {
    type: 'image/png',
    sizes: '64x64',
  })
  setLinkHref('link[rel="apple-touch-icon"]', 'apple-touch-icon', '/apple-touch-icon.png?v=2', {
    sizes: '180x180',
  })
  if (!import.meta.env.DEV) {
    setLinkHref('link[rel="manifest"]', 'manifest', '/manifest.webmanifest', {
      crossorigin: null,
    })
  }
}
