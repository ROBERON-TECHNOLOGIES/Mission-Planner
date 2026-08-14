import { apiRequest, clearToken, storeToken } from './api'

const STORAGE_KEY = 'missing_manual_user'

function saveSession(payload) {
  storeToken(payload.token)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload.user))
  return payload.user
}

export async function loginWithCredentials(email, password) {
  const payload = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return saveSession(payload)
}

export async function registerWithCredentials(name, email, password) {
  const payload = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  return saveSession(payload)
}

export async function logout() {
  try {
    await apiRequest('/auth/logout', { method: 'POST' })
  } finally {
    clearToken()
    localStorage.removeItem(STORAGE_KEY)
  }
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function loginWithProvider(provider) {
  throw new Error(`${provider} sign-in will connect to your auth provider soon.`)
}
