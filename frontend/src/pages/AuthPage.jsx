import { useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, UserRound } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/UI'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  if (user) return <Navigate to="/dashboard" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn({ username: username.trim(), password }, isRegister ? 'register' : 'login')
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-paper dark:bg-[#121916] lg:grid-cols-[.95fr_1.05fr]">
      <section className="relative hidden overflow-hidden bg-moss px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="absolute -bottom-36 -left-36 h-[480px] w-[480px] rounded-full border border-white/10" /><div className="absolute -bottom-20 -left-20 h-[320px] w-[320px] rounded-full border border-white/10" />
        <Link to="/" className="relative flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-[14px] bg-lime font-display text-lg font-extrabold text-moss">S</div><span className="font-display text-lg font-extrabold">spendwise.</span></Link>
        <div className="relative max-w-lg pb-8">
          <p className="mb-5 text-xs font-bold uppercase tracking-[.17em] text-lime">Make room for clarity</p>
          <h1 className="font-display text-5xl font-extrabold leading-[1.08] tracking-[-.05em] xl:text-6xl">Small habits.<br />A bigger picture.</h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/65">Your finances are personal. Your tools should feel that way too.</p>
          <div className="mt-10 flex items-center gap-3 text-xs font-semibold text-white/60"><span className="h-px w-9 bg-lime" />No guesswork. Just your data.</div>
        </div>
        <p className="relative text-xs text-white/40">SpendWise · Personal finance, with perspective.</p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <Link to="/" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-ink/50 transition hover:text-ink dark:text-white/50 dark:hover:text-white lg:invisible"><ArrowLeft size={16} /> Back home</Link>
        <div className="mx-auto my-auto w-full max-w-[420px] py-10">
          <div className="mb-8 lg:hidden"><div className="mb-6 grid h-11 w-11 place-items-center rounded-[15px] bg-moss font-display text-lg font-extrabold text-lime">S</div><p className="eyebrow">SpendWise account</p></div>
          <p className="eyebrow">{isRegister ? 'A fresh start' : 'Welcome back'}</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink dark:text-white">{isRegister ? 'Create your account' : 'Sign in to your space'}</h2>
          <p className="mt-3 text-sm leading-6 text-ink/55 dark:text-white/55">{isRegister ? 'Set up an account to see your spending clearly.' : 'Pick up where you left off.'}</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block"><span className="mb-2 block text-sm font-semibold text-ink/75 dark:text-white/75">Username</span><span className="relative block"><UserRound size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35 dark:text-white/35" /><input className="field pl-10" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required maxLength={100} placeholder="Your username" /></span></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold text-ink/75 dark:text-white/75">Password</span><span className="relative block"><LockKeyhole size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35 dark:text-white/35" /><input className="field pl-10 pr-11" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isRegister ? 'new-password' : 'current-password'} required maxLength={100} placeholder="Enter your password" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-ink/35 hover:text-ink dark:text-white/35 dark:hover:text-white" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">{error}</div>}
            <Button className="w-full !py-3" loading={busy} type="submit">{isRegister ? 'Create account' : 'Log in'} {!busy && <ArrowRight size={16} />}</Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink/50 dark:text-white/50">{isRegister ? 'Already have an account?' : 'New to SpendWise?'}{' '}<Link to={isRegister ? '/login' : '/register'} className="font-bold text-moss hover:underline dark:text-lime">{isRegister ? 'Log in' : 'Create an account'}</Link></p>
          <p className="mt-8 text-center text-[11px] leading-5 text-ink/35 dark:text-white/35">Your credentials are sent directly to the SpendWise authentication API. Passwords are never stored in this frontend.</p>
        </div>
        <div className="flex justify-between border-t border-black/[.06] py-4 text-[11px] text-ink/40 dark:border-white/[.07] dark:text-white/40"><span>© SpendWise</span><span className="flex items-center gap-1.5"><LockKeyhole size={12} /> JWT session</span></div>
      </section>
    </main>
  )
}
