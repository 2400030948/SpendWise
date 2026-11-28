import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('spendwise_theme') || 'light')
  const [currency, setCurrency] = useState(() => localStorage.getItem('spendwise_currency') || 'INR')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('spendwise_theme', theme)
  }, [theme])

  useEffect(() => localStorage.setItem('spendwise_currency', currency), [currency])

  const value = useMemo(() => ({ theme, setTheme, currency, setCurrency }), [theme, currency])
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}
