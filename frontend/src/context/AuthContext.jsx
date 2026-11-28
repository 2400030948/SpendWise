import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/client'

const AuthContext = createContext(null)
const AUTH_KEY = 'spendwise_auth'

function readTokenPayload(token) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3 || parts.some((part) => !part)) return null
    const encoded = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(encoded.padEnd(Math.ceil(encoded.length / 4) * 4, '='))
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

function isValidSession(value) {
  if (!value || typeof value.token !== 'string' || typeof value.username !== 'string' || !value.username.trim()) return false
  const payload = readTokenPayload(value.token)
  return Boolean(
    payload
    && payload.sub === value.username
    && Number.isFinite(payload.exp)
    && payload.exp * 1000 > Date.now(),
  )
}

function readAuth() {
  try {
    const value = JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null')
    if (!isValidSession(value)) {
      sessionStorage.removeItem(AUTH_KEY)
      return null
    }
    return value
  } catch {
    sessionStorage.removeItem(AUTH_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readAuth)

  const signOut = useCallback(() => {
    sessionStorage.removeItem(AUTH_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    window.addEventListener('spendwise:unauthorized', signOut)
    return () => window.removeEventListener('spendwise:unauthorized', signOut)
  }, [signOut])

  const signIn = useCallback(async (credentials, mode = 'login') => {
    const response = mode === 'register'
      ? await authApi.register(credentials)
      : await authApi.login(credentials)

    const session = { token: response.token, username: response.username, role: response.role }
    if (!isValidSession(session)) {
      throw new Error('The authentication service returned an invalid or expired session. Please try again.')
    }

    sessionStorage.setItem(AUTH_KEY, JSON.stringify(session))
    setUser(session)
    return session
  }, [])

  useEffect(() => {
    if (!user) return undefined

    const payload = readTokenPayload(user.token)
    const expiresAt = payload?.exp * 1000
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      signOut()
      return undefined
    }

    const expireSession = () => {
      if (Date.now() >= expiresAt) signOut()
    }
    const timer = window.setTimeout(expireSession, expiresAt - Date.now())
    window.addEventListener('focus', expireSession)
    document.addEventListener('visibilitychange', expireSession)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', expireSession)
      document.removeEventListener('visibilitychange', expireSession)
    }
  }, [user, signOut])

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
