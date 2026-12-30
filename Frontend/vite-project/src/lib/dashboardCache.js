const CACHE_PREFIX = 'hm_dash_cache_v1:'

let memoryEntry = null

function storageKey(userId) {
  return `${CACHE_PREFIX}${userId}`
}

export function readDashboardCache(userId) {
  if (!userId) return null
  const key = storageKey(userId)

  if (memoryEntry && memoryEntry.key === key && memoryEntry.data) {
    return memoryEntry
  }

  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !parsed.data) return null
    memoryEntry = {
      key,
      data: parsed.data,
      fetchedAt: Number(parsed.fetchedAt) || 0,
    }
    return memoryEntry
  } catch {
    return null
  }
}

export function writeDashboardCache(userId, data) {
  if (!userId || !data) return
  const key = storageKey(userId)
  const fetchedAt = Date.now()
  memoryEntry = { key, data, fetchedAt }

  try {
    window.sessionStorage.setItem(key, JSON.stringify({ data, fetchedAt }))
  } catch {
    // Ignore storage quota or restricted browsing errors
  }
}

export function clearDashboardCache() {
  memoryEntry = null
  try {
    const keysToRemove = []
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const k = window.sessionStorage.key(i)
      if (k && k.startsWith(CACHE_PREFIX)) {
        keysToRemove.push(k)
      }
    }
    keysToRemove.forEach((k) => window.sessionStorage.removeItem(k))
  } catch {
    // Ignore storage errors
  }
}
