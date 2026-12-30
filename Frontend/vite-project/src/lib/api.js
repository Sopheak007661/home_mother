const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const CSRF_COOKIE_NAME = 'TRANSPORT-XSRF-TOKEN'

export class ApiError extends Error {
  constructor(status, message, errors = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function getCookie(name) {
  const cookies = document.cookie ? document.cookie.split(';') : []
  for (const part of cookies) {
    const trimmed = part.trim()
    if (trimmed.startsWith(`${name}=`)) {
      return decodeURIComponent(trimmed.slice(name.length + 1))
    }
  }
  return null
}

function defaultMessageForStatus(status, fallback) {
  if (fallback) return fallback
  switch (status) {
    case 401:
      return 'Your session expired. Please sign in again.'
    case 403:
      return 'You do not have permission to perform this action.'
    case 419:
      return 'Security token expired. Please try again.'
    case 422:
      return 'Please check the information you entered.'
    case 429:
      return 'Too many attempts. Please wait one minute.'
    default:
      return 'Something went wrong on the server.'
  }
}

export function resolveApiUrl(path) {
  if (/^https?:\/\//i.test(path)) {
    return path
  }
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
}

export async function ensureCsrfCookie() {
  const headers = {
    Accept: 'application/json',
  }
  const xsrf = getCookie(CSRF_COOKIE_NAME)
  if (xsrf) {
    headers['X-XSRF-TOKEN'] = xsrf
  }

  const res = await fetchWithTimeout(
    resolveApiUrl('/sanctum/csrf-cookie'),
    {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers,
    },
    DEFAULT_TIMEOUT_MS
  )
  if (!res.ok) {
    throw new ApiError(res.status, 'Could not initialize security cookie.')
  }
}

let unauthorizedHandler = null

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn
}

const DEFAULT_TIMEOUT_MS = 15000
const UPLOAD_TIMEOUT_MS = 30000

async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController()
  const externalSignal = options.signal
  const onExternalAbort = () => controller.abort()

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort()
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  let timedOut = false
  const timer = window.setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    })
  } catch (err) {
    if (timedOut) {
      throw new ApiError(0, 'TIMEOUT_ERROR')
    }
    if (err?.name === 'AbortError' && externalSignal?.aborted) {
      throw err
    }
    throw new ApiError(0, 'NETWORK_ERROR')
  } finally {
    window.clearTimeout(timer)
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort)
    }
  }
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method)

  if (isMutation && !getCookie(CSRF_COOKIE_NAME)) {
    try {
      await ensureCsrfCookie()
    } catch {
      // Allow request to proceed so caller receives the real network/server error
    }
  }

  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  }

  const xsrf = getCookie(CSRF_COOKIE_NAME)
  if (xsrf) {
    headers['X-XSRF-TOKEN'] = xsrf
  }

  let body = options.body
  const isFormData = body instanceof FormData
  if (body && !isFormData && typeof body === 'object') {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  const timeoutMs = isFormData ? UPLOAD_TIMEOUT_MS : DEFAULT_TIMEOUT_MS
  const response = await fetchWithTimeout(
    resolveApiUrl(path),
    {
      method,
      credentials: 'include',
      cache: 'no-store',
      headers,
      body,
      signal: options.signal,
    },
    timeoutMs
  )

  // Never retry save mutations automatically (prevents duplicate invoices/records).
  // Refresh the CSRF cookie silently on 419 so the user's manual retry succeeds cleanly.
  if (response.status === 419 && isMutation) {
    ensureCsrfCookie().catch(() => {})
  }

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await response.json().catch(() => null) : null

  if (!response.ok) {
    if (response.status === 401 && unauthorizedHandler && path !== '/api/auth/login') {
      unauthorizedHandler()
    }

    throw new ApiError(
      response.status,
      defaultMessageForStatus(response.status, payload?.message),
      payload?.errors || null
    )
  }

  return payload
}

export function getErrorMessage(error, t) {
  if (!error) return t.errServer
  if (error.message === 'TIMEOUT_ERROR') return t.errTimeout || t.errNetwork
  if (error.status === 0 || error.message === 'NETWORK_ERROR') return t.errNetwork
  if (error.status === 401) return t.err401
  if (error.status === 403) return error.message || t.err403
  if (error.status === 419) return t.err419
  if (error.status === 429) return t.err429
  if (error.status === 422) {
    if (error.errors) {
      const firstKey = Object.keys(error.errors)[0]
      if (firstKey && Array.isArray(error.errors[firstKey]) && error.errors[firstKey][0]) {
        return error.errors[firstKey][0]
      }
    }
    return error.message || t.err422
  }
  return error.message || t.errServer
}

export const api = {
  // Auth
  prefetchCsrfCookie: () => {
    if (getCookie(CSRF_COOKIE_NAME)) return Promise.resolve()
    return ensureCsrfCookie().catch(() => {})
  },
  login: async (email, password) => {
    if (!getCookie(CSRF_COOKIE_NAME)) {
      await ensureCsrfCookie()
    }
    return apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })
  },
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/api/auth/me'),

  // Dashboard
  dashboard: () => apiRequest('/api/dashboard'),

  // Provinces
  provinces: () => apiRequest('/api/provinces'),

  // Invoices
  invoices: (params = {}) => {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) {
        qs.set(k, String(v))
      }
    })
    const query = qs.toString()
    return apiRequest(`/api/invoices${query ? `?${query}` : ''}`)
  },
  invoiceSuggestions: () => apiRequest('/api/invoices/suggestions'),
  invoice: (id) => apiRequest(`/api/invoices/${id}`),
  createInvoice: (data) => apiRequest('/api/invoices', { method: 'POST', body: data }),
  updateInvoice: (id, data) => apiRequest(`/api/invoices/${id}`, { method: 'PUT', body: data }),
  deleteInvoice: (id) => apiRequest(`/api/invoices/${id}`, { method: 'DELETE' }),
  updateItemPayment: (invoiceId, itemId, isPaid) =>
    apiRequest(`/api/invoices/${invoiceId}/items/${itemId}/payment`, {
      method: 'PATCH',
      body: { is_paid: isPaid },
    }),

  // QR Codes
  qrCodes: () => apiRequest('/api/qr-codes'),
  fetchQrCodeImage: async (imageUrl, signal) => {
    const headers = {
      Accept: 'image/*',
    }
    const xsrf = getCookie(CSRF_COOKIE_NAME)
    if (xsrf) {
      headers['X-XSRF-TOKEN'] = xsrf
    }

    const response = await fetchWithTimeout(
      resolveApiUrl(imageUrl),
      {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers,
        signal,
      },
      DEFAULT_TIMEOUT_MS
    )

    if (!response.ok) {
      if (response.status === 401 && unauthorizedHandler) {
        unauthorizedHandler()
      }
      throw new ApiError(response.status, defaultMessageForStatus(response.status))
    }

    return response.blob()
  },
  uploadQrCode: (formData) => apiRequest('/api/qr-codes', { method: 'POST', body: formData }),
  deleteQrCode: (id) => apiRequest(`/api/qr-codes/${id}`, { method: 'DELETE' }),

  // Users (admin)
  users: () => apiRequest('/api/users'),
  createUser: (data) => apiRequest('/api/users', { method: 'POST', body: data }),
  updateUserStatus: (id, isActive) =>
    apiRequest(`/api/users/${id}/status`, { method: 'PATCH', body: { is_active: isActive } }),
  resetUserPassword: (id, password, passwordConfirmation) =>
    apiRequest(`/api/users/${id}/password`, {
      method: 'PUT',
      body: { password, password_confirmation: passwordConfirmation },
    }),

  // Settings
  exchangeRate: () => apiRequest('/api/settings/exchange-rate'),
  updateExchangeRate: (rate) =>
    apiRequest('/api/settings/exchange-rate', {
      method: 'PUT',
      body: { exchange_rate: String(rate) },
    }),

  // Shared Appearance Settings
  appearance: () => apiRequest('/api/settings/appearance'),
  updateAppearance: (data) =>
    apiRequest('/api/settings/appearance', {
      method: 'PUT',
      body: data,
    }),
  uploadBackground: (formData) =>
    apiRequest('/api/settings/appearance/background', {
      method: 'POST',
      body: formData,
    }),
  fetchBackgroundImage: async (imageUrl, signal) => {
    const headers = {
      Accept: 'image/*',
    }
    const xsrf = getCookie(CSRF_COOKIE_NAME)
    if (xsrf) {
      headers['X-XSRF-TOKEN'] = xsrf
    }

    const response = await fetchWithTimeout(
      resolveApiUrl(imageUrl),
      {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers,
        signal,
      },
      DEFAULT_TIMEOUT_MS
    )

    if (!response.ok) {
      if (response.status === 401 && unauthorizedHandler) {
        unauthorizedHandler()
      }
      throw new ApiError(response.status, defaultMessageForStatus(response.status))
    }

    return response.blob()
  },
  deleteBackground: () =>
    apiRequest('/api/settings/appearance/background', {
      method: 'DELETE',
    }),
  resetAppearance: () =>
    apiRequest('/api/settings/appearance/reset', {
      method: 'POST',
    }),

  // App Profile Logo & Public Branding
  branding: () => apiRequest('/api/branding'),
  uploadLogo: (formData) =>
    apiRequest('/api/settings/appearance/logo', {
      method: 'POST',
      body: formData,
    }),
  deleteLogo: () =>
    apiRequest('/api/settings/appearance/logo', {
      method: 'DELETE',
    }),
}
