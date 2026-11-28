import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { PreferencesProvider } from './context/PreferencesContext'
import AppShell from './components/AppShell'

const AuthPage = lazy(() => import('./pages/AuthPage'))
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const ExpensesPage = lazy(() => import('./pages/ExpensesPage'))
const LandingPage = lazy(() => import('./pages/LandingPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))

function RouteLoading() {
  return <div className="flex min-h-[50vh] items-center justify-center gap-3 text-sm text-ink/50 dark:text-white/50"><LoaderCircle size={18} className="animate-spin" />Loading workspace…</div>
}

function ProtectedRoute() {
  const { user } = useAuth()
  const location = useLocation()
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location }} />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <PreferencesProvider>
      <NotificationProvider>
        <AuthProvider>
          <BrowserRouter><Suspense fallback={<RouteLoading />}><AppRoutes /></Suspense></BrowserRouter>
        </AuthProvider>
      </NotificationProvider>
    </PreferencesProvider>
  )
}
