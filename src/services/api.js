const TOKEN_KEY = 'missing_manual_token'
const API_BASE = import.meta.env.VITE_API_URL || '/api/v1'

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = payload.error?.message || payload.error || 'Something went wrong'
    const error = new Error(message)
    error.status = response.status
    error.code = payload.error?.code
    error.details = payload.error?.details
    throw error
  }
  return payload
}

export function storeToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}
