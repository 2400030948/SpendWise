import { ArrowDownRight, ArrowRight, BarChart3, Check, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

const benefits = [
  { icon: BarChart3, title: 'See the whole picture', text: 'Understand how your spending moves over time with charts built from your own records.' },
  { icon: ShieldCheck, title: 'Your account, your data', text: 'Sign in with the SpendWise API and keep your workspace scoped to your account.' },
  { icon: Sparkles, title: 'Simple by design', text: 'Record an expense, organize it, and get back to what matters.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-paper text-ink dark:bg-[#121916] dark:text-white">
      <div className="absolute -right-32 -top-56 h-[600px] w-[600px] rounded-full bg-[#e5eddb] blur-[2px] dark:bg-moss/10" />
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-[14px] bg-moss text-lime"><span className="font-display text-lg font-extrabold">S</span></div>
          <span className="font-display text-lg font-extrabold tracking-tight">spendwise<span className="text-moss dark:text-lime">.</span></span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-ink/65 transition hover:text-ink dark:text-white/65 dark:hover:text-white">Log in</Link>
          <Link to="/register" className="rounded-xl bg-moss px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#234938] dark:bg-lime dark:text-[#142018] dark:hover:bg-[#d0f18e]">Get started <ArrowRight size={15} className="ml-1 inline" /></Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-20 pt-9 sm:px-8 sm:pt-16">
        <section className="grid items-center gap-12 lg:grid-cols-[1.05fr_.95fr] lg:gap-10">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-moss/15 bg-white/70 px-3.5 py-2 text-xs font-bold text-moss shadow-sm dark:border-white/10 dark:bg-white/[.04] dark:text-lime">
              <span className="h-2 w-2 rounded-full bg-[#8dbf5e]" /> A calmer way to manage everyday money
            </div>
            <h1 className="font-display text-[clamp(3.2rem,7vw,6.6rem)] font-extrabold leading-[.99] tracking-[-.07em] text-ink dark:text-white">
              Your money,<br /><span className="text-moss dark:text-lime">in perspective.</span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-7 text-ink/60 dark:text-white/60 sm:text-lg sm:leading-8">A personal finance workspace that turns everyday expenses into a clearer picture. Thoughtful tools, grounded in your own data.</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link to="/register" className="group inline-flex items-center gap-3 rounded-xl bg-moss px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-moss/15 transition hover:-translate-y-0.5 hover:bg-[#234938] dark:bg-lime dark:text-[#142018] dark:hover:bg-[#d0f18e]">Create your account <ArrowRight size={16} className="transition group-hover:translate-x-1" /></Link>
              <Link to="/login" className="rounded-xl px-4 py-3.5 text-sm font-bold text-ink/65 transition hover:bg-white dark:text-white/65 dark:hover:bg-white/[.05]">I already have an account</Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold text-ink/45 dark:text-white/45">
              {['Live account data', 'JWT-secured access', 'No invented transactions'].map((item) => <span key={item} className="flex items-center gap-2"><Check size={14} className="text-moss dark:text-lime" />{item}</span>)}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="absolute -left-7 top-16 z-20 hidden rounded-2xl border border-black/[.06] bg-white/90 p-4 shadow-soft backdrop-blur sm:block dark:border-white/10 dark:bg-[#1b2620]/90">
              <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf4e5] text-moss dark:bg-lime/10 dark:text-lime"><ArrowDownRight size={19} /></div><div><p className="text-xs font-bold text-ink dark:text-white">Insight, not noise</p><p className="mt-1 text-[11px] text-ink/45 dark:text-white/45">Built from your records</p></div></div>
            </div>
            <div className="relative overflow-hidden rounded-[30px] border border-moss/10 bg-[#eaf0e7] p-3 shadow-[0_35px_90px_-40px_rgba(27,65,46,.3)] dark:border-white/10 dark:bg-[#19241e] sm:p-5">
              <div className="rounded-[22px] border border-black/[.06] bg-[#fbfcf9] p-5 dark:border-white/[.07] dark:bg-[#121916] sm:p-7">
                <div className="flex items-center justify-between">
                  <div><p className="text-xs font-semibold text-ink/45 dark:text-white/45">YOUR MONEY, IN FOCUS</p><p className="mt-2 font-display text-xl font-bold tracking-tight text-ink dark:text-white">A clearer view starts here</p></div>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-lime text-moss"><Sparkles size={18} /></div>
                </div>
                <div className="mt-7 rounded-2xl bg-moss p-5 text-white dark:bg-[#243f31] sm:p-6">
                  <div className="flex items-center justify-between"><span className="text-xs font-semibold text-white/60">Personal overview</span><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-lime">READY WHEN YOU ARE</span></div>
                  <p className="mt-9 max-w-[260px] font-display text-2xl font-bold leading-tight tracking-tight">Your real spending.<br />Nothing made up.</p>
                  <div className="mt-7 flex items-end gap-1.5" aria-hidden="true">
                    {[28, 42, 34, 60, 48, 73, 55, 82, 62, 92, 72, 100].map((height, index) => <span key={index} className="flex-1 rounded-t-md bg-lime/70" style={{ height: `${height}px`, opacity: .32 + index * .055 }} />)}
                  </div>
                  <div className="mt-3 flex justify-between text-[10px] font-semibold text-white/40"><span>Your history</span><span>Visualized live</span></div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-black/[.06] p-4 dark:border-white/[.08]"><p className="text-[11px] text-ink/45 dark:text-white/45">EXPENSES</p><div className="mt-3 h-2 w-20 rounded-full bg-moss/15 dark:bg-lime/15" /><div className="mt-2 h-2 w-12 rounded-full bg-moss/10 dark:bg-lime/10" /></div>
                  <div className="rounded-2xl border border-black/[.06] p-4 dark:border-white/[.08]"><p className="text-[11px] text-ink/45 dark:text-white/45">CATEGORIES</p><div className="mt-3 flex gap-1.5"><i className="h-6 w-6 rounded-full bg-lime" /><i className="h-6 w-6 rounded-full bg-moss/20 dark:bg-moss" /><i className="h-6 w-6 rounded-full bg-[#e6c6a9]" /></div></div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-3 hidden rounded-2xl border border-black/[.06] bg-white px-4 py-3 text-xs font-bold text-ink shadow-soft sm:block dark:border-white/10 dark:bg-[#1b2620] dark:text-white"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />One account. Your numbers.</div>
          </div>
        </section>

        <section className="mt-28 grid gap-5 border-t border-black/[.07] pt-10 dark:border-white/[.08] md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="rounded-2xl p-5 transition hover:bg-white/70 dark:hover:bg-white/[.03]">
              <div className="mb-5 flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e6eee0] text-moss dark:bg-lime/10 dark:text-lime"><Icon size={19} /></span><span className="font-display text-xs font-bold text-ink/25 dark:text-white/25">0{index + 1}</span></div>
              <h2 className="font-display text-lg font-bold">{title}</h2><p className="mt-2 max-w-sm text-sm leading-6 text-ink/55 dark:text-white/55">{text}</p>
            </article>
          ))}
        </section>
      </main>
      <footer className="relative z-10 border-t border-black/[.07] px-5 py-6 text-center text-xs text-ink/40 dark:border-white/[.08] dark:text-white/40">SpendWise · Spend with intention.</footer>
    </div>
  )
}
