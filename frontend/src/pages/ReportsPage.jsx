import { useCallback, useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BarChart3, Clock3, FileText, Info, Plus, RefreshCw, Sparkles } from 'lucide-react'
import { expenseApi, getErrorMessage, reportApi } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/NotificationContext'
import { usePreferences } from '../context/PreferencesContext'
import { Button, EmptyState, ErrorState, formatDate, formatMoney, LoadingState, PageHeader } from '../components/UI'

function monthlyTotals(expenses) {
  const totals = new Map()
  expenses.forEach((expense) => {
    const date = new Date(`${expense.date}T12:00:00`)
    const key = String(expense.date).slice(0, 7)
    if (!key || Number.isNaN(date.getTime())) return
    const month = new Intl.DateTimeFormat(undefined, { month: 'short', year: '2-digit' }).format(date)
    totals.set(key, { key, month, total: (totals.get(key)?.total || 0) + (Number(expense.amount) || 0) })
  })
  return [...totals.values()].sort((a, b) => a.key.localeCompare(b.key)).slice(-8)
}

function currentMonthKey() {
  const today = new Date()
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
}

export default function ReportsPage() {
  const { user } = useAuth()
  const { currency } = usePreferences()
  const notify = useNotify()
  const [reports, setReports] = useState([])
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [reportRows, expenseRows] = await Promise.all([
        reportApi.history(user.username),
        expenseApi.listForUser(user.username),
      ])
      setReports(reportRows)
      setExpenses(expenseRows)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [user.username])
  useEffect(() => { load() }, [load])

  const chartData = useMemo(() => monthlyTotals(expenses), [expenses])
  const sortedReports = useMemo(() => [...reports].sort((a, b) => String(b.generatedAt).localeCompare(String(a.generatedAt))), [reports])
  const thisMonthTotal = useMemo(() => {
    const currentMonth = currentMonthKey()
    return expenses.filter((item) => String(item.date).slice(0, 7) === currentMonth).reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  }, [expenses])

  async function generateReport() {
    setGenerating(true)
    try {
      const report = await reportApi.generate(user.username)
      setReports((current) => [report, ...current])
      notify('A fresh summary report was generated and saved.')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <>
      <PageHeader eyebrow="Your numbers, summarized" title="Reports & analytics" description="Saved report totals from the report service and monthly trends derived from your actual expenses." action={<Button onClick={generateReport} loading={generating}><Plus size={16} /> Generate report</Button>} />
      {loading ? <div className="surface"><LoadingState label="Loading reports and expense history…" /></div> : error ? <ErrorState message={error} onRetry={load} /> : <>
        <div className="mb-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-900 dark:border-sky-900/70 dark:bg-sky-950/25 dark:text-sky-200"><strong>What the API provides:</strong> reports contain a total expense, expense count, user ID, and generated timestamp. Category/month breakdowns are calculated from your live expense records in this frontend; there is no report export or budget endpoint.</div>
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="surface p-5"><div className="flex items-center justify-between"><p className="text-xs font-semibold text-ink/50 dark:text-white/50">Spent this month</p><Clock3 size={17} className="text-moss dark:text-lime" /></div><p className="mt-3 font-display text-2xl font-extrabold text-ink dark:text-white">{formatMoney(thisMonthTotal, currency)}</p><p className="mt-1 text-xs text-ink/40 dark:text-white/40">Calculated from expense dates</p></div>
          <div className="surface p-5"><div className="flex items-center justify-between"><p className="text-xs font-semibold text-ink/50 dark:text-white/50">Recorded expenses</p><FileText size={17} className="text-moss dark:text-lime" /></div><p className="mt-3 font-display text-2xl font-extrabold text-ink dark:text-white">{expenses.length}</p><p className="mt-1 text-xs text-ink/40 dark:text-white/40">Returned for your username</p></div>
          <div className="surface p-5"><div className="flex items-center justify-between"><p className="text-xs font-semibold text-ink/50 dark:text-white/50">Saved reports</p><Sparkles size={17} className="text-moss dark:text-lime" /></div><p className="mt-3 font-display text-2xl font-extrabold text-ink dark:text-white">{reports.length}</p><p className="mt-1 text-xs text-ink/40 dark:text-white/40">Persisted summary snapshots</p></div>
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
          <div className="surface p-5 sm:p-6">
            <div className="mb-5 flex items-start justify-between"><div><p className="eyebrow">From transaction history</p><h2 className="mt-1 font-display text-lg font-bold text-ink dark:text-white">Monthly expense trend</h2></div><div className="rounded-xl bg-[#edf2e9] p-2.5 text-moss dark:bg-lime/10 dark:text-lime"><BarChart3 size={17} /></div></div>
            {chartData.length ? <div className="h-[300px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}><CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={.07} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'currentColor', opacity: .48 }} dy={8} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'currentColor', opacity: .42 }} tickFormatter={(value) => new Intl.NumberFormat(undefined, { notation: 'compact' }).format(value)} /><Tooltip formatter={(value) => formatMoney(value, currency)} contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Bar dataKey="total" name="Expenses" fill="#6e946e" radius={[6, 6, 0, 0]} maxBarSize={42} /></BarChart></ResponsiveContainer></div> : <EmptyState icon={BarChart3} title="No expense history to chart" description="This chart uses actual expense dates and amounts. Add records to see your monthly pattern." />}
          </div>

          <div className="surface p-5 sm:p-6">
            <div className="mb-4 flex items-start justify-between"><div><p className="eyebrow">Report service</p><h2 className="mt-1 font-display text-lg font-bold text-ink dark:text-white">Saved summaries</h2></div><button onClick={load} aria-label="Refresh reports" className="rounded-lg p-2 text-ink/40 hover:bg-black/[.04] dark:text-white/40 dark:hover:bg-white/[.05]"><RefreshCw size={15} /></button></div>
            {sortedReports.length ? <div className="max-h-[390px] divide-y divide-black/[.06] overflow-y-auto dark:divide-white/[.07]">
              {sortedReports.map((report) => <article key={report.reportId} className="py-4 first:pt-1"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf2e9] text-moss dark:bg-white/[.05] dark:text-lime"><FileText size={16} /></div><div><p className="text-sm font-bold text-ink dark:text-white">Report #{report.reportId}</p><p className="mt-1 text-xs text-ink/45 dark:text-white/45">{formatDate(report.generatedAt)}</p></div></div><span className="text-xs font-semibold text-ink/45 dark:text-white/45">{report.expenseCount} items</span></div><p className="ml-12 mt-3 font-display text-xl font-extrabold text-ink dark:text-white">{formatMoney(report.totalExpense, currency)}</p></article>)}
            </div> : <EmptyState icon={FileText} title="No saved reports" description="Generate a report to ask the backend to aggregate and save your current total and expense count." action={<Button onClick={generateReport} loading={generating}>Generate first report</Button>} />}
          </div>
        </section>
        <p className="mt-5 text-center text-[11px] text-ink/35 dark:text-white/35"><Info size={13} className="mr-1 inline" />Report downloads are not available because the backend does not provide an export endpoint.</p>
      </>}
    </>
  )
}
