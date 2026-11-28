import { useState } from 'react'
import { Check, LogOut, Moon, Sun, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar, Button, PageHeader } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/NotificationContext'
import { usePreferences } from '../context/PreferencesContext'

const currencies = [
  ['INR', 'Indian Rupee · ₹'],
  ['USD', 'US Dollar · $'],
  ['EUR', 'Euro · €'],
  ['GBP', 'British Pound · £'],
  ['CAD', 'Canadian Dollar · CA$'],
  ['AUD', 'Australian Dollar · A$'],
  ['JPY', 'Japanese Yen · ¥'],
]

export default function SettingsPage() {
  const { user, signOut } = useAuth()
  const { theme, setTheme, currency, setCurrency } = usePreferences()
  const [saved, setSaved] = useState(false)
  const navigate = useNavigate()
  const notify = useNotify()

  function updateCurrency(value) {
    setCurrency(value)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1800)
  }

  function logout() {
    signOut()
    notify('You have been signed out.')
    navigate('/login', { replace: true })
  }

  return (
    <>
      <PageHeader eyebrow="Your workspace" title="Profile & settings" description="Manage the account details returned by the authentication service and your local display preferences." />
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <section className="surface p-5 sm:p-7">
          <div className="mb-6 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf0e7] text-moss dark:bg-lime/10 dark:text-lime"><UserRound size={18} /></div><div><h2 className="font-display font-bold text-ink dark:text-white">Account profile</h2><p className="text-xs text-ink/45 dark:text-white/45">Authentication service details</p></div></div>
          <div className="flex items-center gap-4 rounded-2xl bg-[#f7f8f5] p-4 dark:bg-white/[.035]"><Avatar name={user.username} size="lg" /><div><p className="font-bold text-ink dark:text-white">{user.username}</p><p className="mt-1 text-xs text-ink/45 dark:text-white/45">{user.role || 'User'} account</p></div></div>
          <div className="mt-5 space-y-4">
            <div><p className="eyebrow mb-2">Username</p><input className="field" value={user.username} readOnly /></div>
            <div><p className="eyebrow mb-2">Role</p><input className="field" value={user.role || 'USER'} readOnly /></div>
          </div>
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/25 dark:text-amber-200"><strong>Not available from backend:</strong> profile editing, email, password changes, and account deletion do not have API endpoints. These account fields are read-only.</div>
        </section>

        <section className="surface p-5 sm:p-7">
          <div className="mb-6"><p className="eyebrow">Your experience</p><h2 className="mt-1 font-display font-bold text-ink dark:text-white">Display preferences</h2><p className="mt-1 text-xs text-ink/45 dark:text-white/45">Stored in this browser only. Not synchronized to the backend.</p></div>
          <div className="border-b border-black/[.06] pb-5 dark:border-white/[.07]"><div className="mb-3 flex items-center justify-between"><div><p className="text-sm font-bold text-ink dark:text-white">Appearance</p><p className="mt-1 text-xs text-ink/45 dark:text-white/45">Choose your preferred workspace theme.</p></div><span className="rounded-lg bg-[#edf2e9] p-2 text-moss dark:bg-white/[.05] dark:text-lime">{theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}</span></div><div className="grid grid-cols-2 gap-3">
            {['light', 'dark'].map((option) => <button key={option} onClick={() => setTheme(option)} className={`flex items-center justify-between rounded-xl border p-3 text-sm font-bold capitalize transition ${theme === option ? 'border-moss bg-moss/[.04] text-moss dark:border-lime dark:bg-lime/[.05] dark:text-lime' : 'border-black/[.08] text-ink/55 hover:bg-black/[.025] dark:border-white/[.08] dark:text-white/55 dark:hover:bg-white/[.03]'}`}>{option}{theme === option && <Check size={15} />}</button>)}
          </div></div>
          <div className="mt-5"><label htmlFor="currency" className="text-sm font-bold text-ink dark:text-white">Display currency</label><p className="mb-3 mt-1 text-xs text-ink/45 dark:text-white/45">Formats values for display; stored amounts are unchanged.</p><div className="flex items-center gap-3"><select id="currency" className="field" value={currency} onChange={(event) => updateCurrency(event.target.value)}>{currencies.map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select>{saved && <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400"><Check size={14} /> Saved</span>}</div></div>
        </section>
      </div>
      <section className="surface mt-5 flex flex-wrap items-center justify-between gap-4 p-5 sm:px-7"><div><h2 className="font-display font-bold text-ink dark:text-white">Sign out of this device</h2><p className="mt-1 text-xs text-ink/45 dark:text-white/45">Your session token will be removed from this browser session.</p></div><Button variant="secondary" onClick={logout}><LogOut size={15} /> Sign out</Button></section>
      <p className="mt-5 text-center text-[11px] text-ink/35 dark:text-white/35">Session tokens are held in session storage and cleared when you sign out or the API rejects the session.</p>
    </>
  )
}
