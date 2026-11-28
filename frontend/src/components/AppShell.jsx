import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BarChart3, ChevronDown, Command, LayoutDashboard, LogOut, Menu, Moon, ReceiptText, Settings2, Shapes, Sun, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { Avatar } from './UI'

const navigation = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/expenses', label: 'Expenses', icon: ReceiptText },
  { to: '/categories', label: 'Categories', icon: Shapes },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
]

function Sidebar({ closeMenu }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  return (
    <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-black/[.06] bg-[#fbfcf9] px-4 py-5 dark:border-white/[.07] dark:bg-[#151d19]">
      <NavLink to="/dashboard" onClick={closeMenu} className="mb-9 flex items-center gap-3 px-2">
        <div className="grid h-10 w-10 place-items-center rounded-[14px] bg-moss text-lime shadow-sm"><Command size={19} strokeWidth={2.5} /></div>
        <div><p className="font-display text-[17px] font-extrabold tracking-tight text-ink dark:text-white">spendwise<span className="text-moss dark:text-lime">.</span></p><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-ink/40 dark:text-white/40">Personal finance</p></div>
      </NavLink>

      <p className="eyebrow mb-3 px-3">Workspace</p>
      <nav className="space-y-1">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={closeMenu} className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${isActive ? 'bg-moss text-white shadow-sm dark:bg-lime dark:text-[#172019]' : 'text-ink/55 hover:bg-black/[.04] hover:text-ink dark:text-white/55 dark:hover:bg-white/[.05] dark:hover:text-white'}`}>
            <Icon size={17} strokeWidth={1.9} />
            <span className="flex-1">{label}</span>
            {label === 'Reports' && <span className="h-1.5 w-1.5 rounded-full bg-lime dark:bg-moss" />}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <div className="mb-4 rounded-2xl bg-[#eaf0e7] p-4 dark:bg-white/[.04]">
          <div className="mb-3 flex items-center gap-2 text-moss dark:text-lime"><span className="h-2 w-2 rounded-full bg-[#7bbd67]" /><span className="text-xs font-bold">API-backed workspace</span></div>
          <p className="text-xs leading-5 text-ink/55 dark:text-white/50">Views use live API responses; unavailable services are reported in context.</p>
        </div>
        <NavLink to="/settings" onClick={closeMenu} className={({ isActive }) => `mb-3 flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${isActive ? 'bg-black/[.05] text-ink dark:bg-white/[.06] dark:text-white' : 'text-ink/55 hover:bg-black/[.04] dark:text-white/55 dark:hover:bg-white/[.05]'}`}>
          <Settings2 size={17} /> Profile & settings <ChevronDown size={14} className="ml-auto -rotate-90" />
        </NavLink>
        <div className="flex items-center gap-3 border-t border-black/[.07] px-2 pt-4 dark:border-white/[.08]">
          <Avatar name={user?.username} />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-ink dark:text-white">{user?.username}</p><p className="text-xs text-ink/45 dark:text-white/45">{user?.role || 'Account'}</p></div>
          <button type="button" title="Sign out" onClick={() => { signOut(); navigate('/login') }} className="rounded-lg p-2 text-ink/40 transition hover:bg-rose-50 hover:text-rose-600 dark:text-white/40 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"><LogOut size={17} /></button>
        </div>
      </div>
    </aside>
  )
}

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme, setTheme } = usePreferences()
  const location = useLocation()
  const currentPage = navigation.find((item) => location.pathname.startsWith(item.to))?.label || 'Settings'

  return (
    <div className="min-h-screen bg-paper text-ink transition-colors dark:bg-[#121916] dark:text-[#edf2eb]">
      <div className="mx-auto flex min-h-screen max-w-[1680px]">
        <div className="hidden lg:block"><Sidebar /></div>
        {menuOpen && <div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-black/45" onClick={() => setMenuOpen(false)} aria-label="Close menu" /><div className="relative h-full w-[280px] animate-[slide-in_.2s_ease-out]"><Sidebar closeMenu={() => setMenuOpen(false)} /><button className="absolute right-3 top-4 rounded-lg p-2 text-ink/50 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button></div></div>}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-black/[.06] bg-paper/90 px-4 backdrop-blur-xl dark:border-white/[.06] dark:bg-[#121916]/90 sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <button onClick={() => setMenuOpen(true)} className="rounded-lg p-2 text-ink/60 hover:bg-black/[.05] dark:text-white/60 dark:hover:bg-white/[.06] lg:hidden" aria-label="Open menu"><Menu size={20} /></button>
              <div><p className="eyebrow">SpendWise / {currentPage}</p><p className="mt-0.5 text-xs text-ink/40 dark:text-white/40">Your money, in perspective</p></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden rounded-full border border-black/[.07] px-3 py-1.5 text-[11px] font-semibold text-ink/45 dark:border-white/[.08] dark:text-white/45 sm:flex sm:items-center sm:gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> JWT session</div>
              <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="rounded-xl border border-black/[.07] p-2.5 text-ink/55 transition hover:bg-white dark:border-white/[.08] dark:text-white/55 dark:hover:bg-white/[.06]" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            </div>
          </header>
          <main className="mx-auto max-w-[1400px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-10"><Outlet /></main>
        </div>
      </div>
    </div>
  )
}
