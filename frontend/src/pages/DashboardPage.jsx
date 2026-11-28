import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, ArrowDownRight, ArrowRight, BarChart3, CalendarDays, CircleDollarSign, Plus, ReceiptText, Shapes, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { categoryApi, expenseApi, getErrorMessage, reportApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { Button, EmptyState, ErrorState, formatDate, formatMoney, LoadingState, PageHeader } from '../components/UI'

const chartColors = ['#406e59', '#b6d77e', '#e4ae78', '#7ba6a2', '#b58aaf', '#ed8670']

function currentMonthExpenses(expenses) {
  const today = new Date()
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
  return expenses.filter((item) => String(item.date).slice(0, 7) === month)
}

function getMonthlyData(expenses) {
  const today = new Date()
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - (5 - index), 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    return { key, month: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date), total: 0 }
  })
  const byMonth = new Map(months.map((item) => [item.key, item]))
  expenses.forEach((expense) => {
    const entry = byMonth.get(String(expense.date).slice(0, 7))
    if (entry) entry.total += Number(expense.amount) || 0
  })
  return months
}

function StatCard({ icon: Icon, label, value, note, accent = false }) {
  return (
    <div className={`surface relative overflow-hidden p-5 sm:p-6 ${accent ? 'bg-moss text-white dark:bg-[#243f31]' : ''}`}>
      {accent && <div className="absolute -right-7 -top-9 h-32 w-32 rounded-full border border-white/[.08]" />}
      <div className="relative flex items-start justify-between"><div><p className={`text-xs font-semibold ${accent ? 'text-white/60' : 'text-ink/50 dark:text-white/50'}`}>{label}</p><p className={`mt-3 font-display text-[1.65rem] font-extrabold tracking-tight ${accent ? 'text-white' : 'text-ink dark:text-white'}`}>{value}</p></div><div className={`rounded-xl p-2.5 ${accent ? 'bg-white/10 text-lime' : 'bg-[#eaf0e7] text-moss dark:bg-lime/10 dark:text-lime'}`}><Icon size={18} /></div></div>
      <p className={`relative mt-3 text-xs ${accent ? 'text-white/55' : 'text-ink/45 dark:text-white/45'}`}>{note}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { currency } = usePreferences()
  const [data, setData] = useState({ expenses: [], categories: [], reports: [] })
  const [errors, setErrors] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const results = await Promise.allSettled([
      expenseApi.listForUser(user.username),
      categoryApi.list(),
      reportApi.history(user.username),
    ])
    setData({
      expenses: results[0].status === 'fulfilled' ? results[0].value : [],
      categories: results[1].status === 'fulfilled' ? results[1].value : [],
      reports: results[2].status === 'fulfilled' ? results[2].value : [],
    })
    setErrors(results.flatMap((result, index) => result.status === 'rejected' ? [`${['Expenses', 'Categories', 'Reports'][index]}: ${getErrorMessage(result.reason)}`] : []))
    setLoading(false)
  }, [user.username])

  useEffect(() => { load() }, [load])

  const monthlyExpenses = useMemo(() => currentMonthExpenses(data.expenses), [data.expenses])
  const monthTotal = monthlyExpenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  const monthlyData = useMemo(() => getMonthlyData(data.expenses), [data.expenses])
  const categoryData = useMemo(() => {
    const totals = new Map()
    data.expenses.forEach((item) => {
      const name = item.categoryName || data.categories.find((category) => category.categoryId === item.categoryId)?.name || 'Uncategorized'
      totals.set(name, (totals.get(name) || 0) + (Number(item.amount) || 0))
    })
    return [...totals].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value)
  }, [data.expenses, data.categories])
  const latestReport = [...data.reports].sort((a, b) => String(b.generatedAt).localeCompare(String(a.generatedAt)))[0]
  const hasExpenses = data.expenses.length > 0

  if (loading) return <LoadingState label="Gathering your latest numbers…" />

  return (
    <>
      <PageHeader eyebrow="Your overview" title={`Good to see you, ${user.username}.`} description="Here’s the shape of your spending, based on the expenses in your account." action={<Link to="/expenses" className="inline-flex items-center gap-2 rounded-xl bg-moss px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#234938] dark:bg-lime dark:text-[#142018] dark:hover:bg-[#d0f18e]"><Plus size={16} /> Add expense</Link>} />
      {errors.length > 0 && <div role="status" className="mb-6 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"><p className="font-bold">Some dashboard information could not be loaded.</p>{errors.map((error) => <p key={error} className="mt-1 text-xs">{error}</p>)}<button onClick={load} className="mt-2 text-xs font-bold underline">Retry</button></div>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CircleDollarSign} label="Spent this month" value={formatMoney(monthTotal, currency)} note={`${monthlyExpenses.length} recorded ${monthlyExpenses.length === 1 ? 'expense' : 'expenses'} this month`} accent />
        <StatCard icon={ReceiptText} label="All expenses" value={data.expenses.length.toLocaleString()} note="Your recorded transactions" />
        <StatCard icon={Shapes} label="Categories" value={data.categories.length.toLocaleString()} note="Available across your workspace" />
        <StatCard icon={Activity} label="Latest report" value={latestReport ? formatMoney(latestReport.totalExpense, currency) : 'Not generated'} note={latestReport ? `Generated ${formatDate(latestReport.generatedAt)}` : 'Generate a summary from your expense history'} />
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="surface min-w-0 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><p className="eyebrow">Spending activity</p><h2 className="mt-1 font-display text-lg font-bold text-ink dark:text-white">Last six months</h2></div><div className="flex items-center gap-1.5 rounded-full bg-[#f0f3ed] px-3 py-1.5 text-[11px] font-semibold text-ink/50 dark:bg-white/[.05] dark:text-white/50"><CalendarDays size={13} /> By expense date</div></div>
          {hasExpenses ? <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                <defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#557b60" stopOpacity={0.25} /><stop offset="95%" stopColor="#557b60" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.07} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'currentColor', opacity: .48 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'currentColor', opacity: .4 }} tickFormatter={(value) => new Intl.NumberFormat(undefined, { notation: 'compact' }).format(value)} />
                <Tooltip formatter={(value) => formatMoney(value, currency)} contentStyle={{ background: 'var(--tooltip-bg, #fff)', border: '1px solid rgba(0,0,0,.08)', borderRadius: 12, fontSize: 12 }} />
                <Area type="monotone" dataKey="total" name="Expenses" stroke="#477253" strokeWidth={2.5} fill="url(#spendFill)" activeDot={{ r: 5, fill: '#c4e879', stroke: '#477253', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div> : <EmptyState icon={BarChart3} title="Your trend starts with an expense" description="Once you record real expenses, this chart will show how your spending moves over time." action={<Link to="/expenses" className="text-sm font-bold text-moss hover:underline dark:text-lime">Add your first expense <ArrowRight size={14} className="inline" /></Link>} />}
        </div>

        <div className="surface min-w-0 p-5 sm:p-6">
          <p className="eyebrow">Where it goes</p><h2 className="mt-1 font-display text-lg font-bold text-ink dark:text-white">By category</h2>
          {categoryData.length ? <>
            <div className="relative mt-2 h-[190px]">
              <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={78} paddingAngle={3} stroke="none">{categoryData.map((item, index) => <Cell key={item.name} fill={chartColors[index % chartColors.length]} />)}</Pie><Tooltip formatter={(value) => formatMoney(value, currency)} contentStyle={{ borderRadius: 12, fontSize: 12 }} /></PieChart></ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-[10px] font-semibold uppercase tracking-wider text-ink/40 dark:text-white/40">Total</span><span className="mt-1 text-sm font-bold text-ink dark:text-white">{formatMoney(data.expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0), currency)}</span></div>
            </div>
            <div className="mt-2 space-y-3">{categoryData.slice(0, 4).map((item, index) => <div key={item.name} className="flex items-center gap-2.5 text-xs"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} /><span className="min-w-0 flex-1 truncate font-semibold text-ink/70 dark:text-white/70">{item.name}</span><span className="font-bold text-ink dark:text-white">{formatMoney(item.value, currency)}</span></div>)}</div>
          </> : <EmptyState icon={Shapes} title="Nothing to break down yet" description="Category insights appear as you add expenses." />}
        </div>
      </section>

      <section className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="surface p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between"><div><p className="eyebrow">Recent activity</p><h2 className="mt-1 font-display text-lg font-bold text-ink dark:text-white">Latest expenses</h2></div><Link to="/expenses" className="text-xs font-bold text-moss hover:underline dark:text-lime">View all <ArrowRight size={13} className="ml-1 inline" /></Link></div>
          {data.expenses.length ? <div className="divide-y divide-black/[.06] dark:divide-white/[.07]">
            {[...data.expenses].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5).map((item) => <div key={item.expenseId} className="flex items-center gap-3 py-3.5"><div className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf2e9] text-moss dark:bg-white/[.05] dark:text-lime"><ReceiptText size={16} /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-ink dark:text-white">{item.description || item.categoryName || 'Expense'}</p><p className="mt-1 text-xs text-ink/45 dark:text-white/45">{item.categoryName || 'Uncategorized'} · {formatDate(item.date)}</p></div><p className="text-sm font-bold text-ink dark:text-white">−{formatMoney(item.amount, currency)}</p></div>)}
          </div> : <EmptyState icon={ReceiptText} title="Your activity will show up here" description="Expenses entered through your account appear here—no sample transactions." />}
        </div>

        <div className="surface flex flex-col justify-between overflow-hidden bg-[#eef2e9] p-5 dark:bg-[#1a271f] sm:p-6">
          <div><div className="mb-5 flex items-center justify-between"><p className="eyebrow">A useful summary</p><span className="rounded-full bg-white/70 p-2 text-moss dark:bg-white/[.06] dark:text-lime"><Sparkles size={16} /></span></div>
            <h2 className="font-display text-xl font-bold tracking-tight text-ink dark:text-white">Turn your records into a report.</h2><p className="mt-2 text-sm leading-6 text-ink/55 dark:text-white/55">Generate a saved total and expense count from your current account history.</p>
          </div>
          {latestReport ? <div className="mt-7 rounded-2xl bg-white/75 p-4 dark:bg-white/[.05]"><p className="text-xs text-ink/45 dark:text-white/45">Last report · {formatDate(latestReport.generatedAt)}</p><p className="mt-2 font-display text-2xl font-extrabold text-ink dark:text-white">{formatMoney(latestReport.totalExpense, currency)}</p><p className="mt-1 text-xs text-ink/50 dark:text-white/50">{latestReport.expenseCount} expenses included</p></div> : <div className="mt-7 flex items-center gap-2 rounded-2xl bg-white/75 p-4 text-xs font-semibold text-ink/55 dark:bg-white/[.05] dark:text-white/55"><ArrowDownRight size={16} className="text-moss dark:text-lime" /> Reports are saved by your backend.</div>}
          <Link to="/reports" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-moss hover:underline dark:text-lime">Explore reports <ArrowRight size={15} /></Link>
        </div>
      </section>
    </>
  )
}
