import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, ReceiptText, Search, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { categoryApi, expenseApi, getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useNotify } from '../context/NotificationContext'
import { usePreferences } from '../context/PreferencesContext'
import { Button, EmptyState, ErrorState, formatDate, formatMoney, LoadingState, Modal, PageHeader } from '../components/UI'

const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function ExpensesPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { currency } = usePreferences()
  const notify = useNotify()
  const [expenses, setExpenses] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ amount: '', date: today(), categoryId: '', description: '' })
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [expenseRows, categoryRows] = await Promise.all([expenseApi.listForUser(user.username), categoryApi.list()])
      setExpenses(expenseRows)
      setCategories(categoryRows)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [user.username])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => expenses.filter((expense) => {
    const categoryName = expense.categoryName || categories.find((category) => category.categoryId === expense.categoryId)?.name || 'Uncategorized'
    const matchesText = `${expense.description || ''} ${categoryName}`.toLowerCase().includes(query.toLowerCase())
    return matchesText && (!filter || String(expense.categoryId) === filter)
  }).sort((a, b) => String(b.date).localeCompare(String(a.date))), [expenses, categories, filter, query])

  async function createExpense(event) {
    event.preventDefault()
    if (!form.categoryId || Number(form.amount) <= 0) return
    setSaving(true)
    try {
      const created = await expenseApi.create({
        userId: user.username,
        amount: Number(form.amount),
        date: form.date,
        categoryId: Number(form.categoryId),
        description: form.description.trim() || null,
      })
      setExpenses((current) => [created, ...current])
      setModalOpen(false)
      setForm({ amount: '', date: today(), categoryId: '', description: '' })
      notify('Expense added to your records.')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function deleteExpense(expense) {
    if (!window.confirm('Delete this expense? This action cannot be undone.')) return
    setDeleting(expense.expenseId)
    try {
      await expenseApi.remove(expense.expenseId)
      setExpenses((current) => current.filter((item) => item.expenseId !== expense.expenseId))
      notify('Expense deleted.')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <>
      <PageHeader eyebrow="Your transactions" title="Expenses" description="A clear ledger of the spending recorded under your account." action={<Button onClick={() => setModalOpen(true)}><Plus size={16} /> Add expense</Button>} />
      <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/25 dark:text-amber-200"><strong>Backend capability:</strong> expenses can be created and deleted, but there is no expense update endpoint. Existing entries are read-only here.</div>
      {loading ? <div className="surface"><LoadingState label="Loading your expenses…" /></div> : error ? <ErrorState message={error} onRetry={load} /> : <>
        <section className="surface overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-black/[.06] p-4 dark:border-white/[.07] sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="relative w-full sm:max-w-xs"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35 dark:text-white/35" /><input className="field py-2.5 pl-9" placeholder="Search expenses" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
            <select className="field w-full py-2.5 sm:w-52" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter by category"><option value="">All categories</option>{categories.map((category) => <option key={category.categoryId} value={category.categoryId}>{category.name}</option>)}</select>
          </div>
          {filtered.length ? <div className="overflow-x-auto">
            <table className="w-full min-w-[690px] text-left">
              <thead><tr className="bg-[#f8f9f6] text-[10px] font-bold uppercase tracking-[.13em] text-ink/40 dark:bg-white/[.025] dark:text-white/40"><th className="px-5 py-3.5">Expense</th><th className="px-5 py-3.5">Category</th><th className="px-5 py-3.5">Date</th><th className="px-5 py-3.5 text-right">Amount</th><th className="w-16 px-4 py-3.5" /></tr></thead>
              <tbody className="divide-y divide-black/[.05] dark:divide-white/[.06]">
                {filtered.map((expense) => {
                  const categoryName = expense.categoryName || categories.find((category) => category.categoryId === expense.categoryId)?.name || 'Uncategorized'
                  return <tr key={expense.expenseId} className="transition hover:bg-black/[.015] dark:hover:bg-white/[.025]">
                    <td className="px-5 py-4"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf2e9] text-moss dark:bg-white/[.05] dark:text-lime"><ReceiptText size={16} /></span><span><span className="block text-sm font-bold text-ink dark:text-white">{expense.description || categoryName}</span><span className="mt-1 block text-xs text-ink/40 dark:text-white/40">ID {expense.expenseId}</span></span></div></td>
                    <td className="px-5 py-4 text-sm text-ink/65 dark:text-white/65">{categoryName}</td>
                    <td className="px-5 py-4 text-sm text-ink/55 dark:text-white/55">{formatDate(expense.date)}</td>
                    <td className="px-5 py-4 text-right text-sm font-bold text-ink dark:text-white">{formatMoney(expense.amount, currency)}</td>
                    <td className="px-4 py-4 text-right"><button type="button" onClick={() => deleteExpense(expense)} disabled={deleting === expense.expenseId} title="Delete expense" aria-label={`Delete ${expense.description || 'expense'}`} className="rounded-lg p-2 text-ink/35 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:text-white/35 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"><Trash2 size={16} /></button></td>
                  </tr>
                })}
              </tbody>
            </table>
            <div className="border-t border-black/[.05] px-5 py-3 text-xs text-ink/40 dark:border-white/[.06] dark:text-white/40">Showing {filtered.length} of {expenses.length} expenses · values from your account</div>
          </div> : <EmptyState icon={ReceiptText} title={expenses.length ? 'No matching expenses' : 'No expenses recorded yet'} description={expenses.length ? 'Try another search or category.' : 'Add an expense to start building your real spending history.'} action={!expenses.length && <Button onClick={() => setModalOpen(true)}><Plus size={15} /> Add first expense</Button>} />}
        </section>
      </>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add an expense" description="This record will be saved to your SpendWise account.">
        {categories.length === 0 ? <EmptyState icon={ReceiptText} title="Create a category first" description="The backend requires a valid category ID before it can save an expense." action={<Button onClick={() => { setModalOpen(false); navigate('/categories') }}>Manage categories</Button>} /> : <form onSubmit={createExpense} className="space-y-4">
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-ink/60 dark:text-white/60">Amount</span><input className="field" type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} placeholder="0.00" required /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-ink/60 dark:text-white/60">Date</span><input className="field" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required /></label>
            <label className="block"><span className="mb-1.5 block text-xs font-bold text-ink/60 dark:text-white/60">Category</span><select className="field" value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} required><option value="">Choose one</option>{categories.map((category) => <option key={category.categoryId} value={category.categoryId}>{category.name}</option>)}</select></label>
          </div>
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-ink/60 dark:text-white/60">Description <span className="font-normal text-ink/35 dark:text-white/35">· optional</span></span><input className="field" maxLength="250" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What was this expense for?" /></label>
          <p className="text-[11px] text-ink/40 dark:text-white/40">Saved with userId <strong>{user.username}</strong> to match the backend contract.</p>
          <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button><Button loading={saving} type="submit">Save expense</Button></div>
        </form>}
      </Modal>
    </>
  )
}
