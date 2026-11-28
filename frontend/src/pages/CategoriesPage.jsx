import { useCallback, useEffect, useState } from 'react'
import { Check, Pencil, Plus, Shapes, Trash2 } from 'lucide-react'
import { categoryApi, getErrorMessage } from '../api/client'
import { useNotify } from '../context/NotificationContext'
import { Button, EmptyState, ErrorState, LoadingState, Modal, PageHeader } from '../components/UI'

export default function CategoriesPage() {
  const notify = useNotify()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setCategories(await categoryApi.list())
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditing(null)
    setName('')
    setModalOpen(true)
  }

  function openEdit(category) {
    setEditing(category)
    setName(category.name)
    setModalOpen(true)
  }

  async function saveCategory(event) {
    event.preventDefault()
    const categoryName = name.trim()
    if (!categoryName) return
    setSaving(true)
    try {
      const saved = editing
        ? await categoryApi.update(editing.categoryId, { name: categoryName })
        : await categoryApi.create({ name: categoryName })
      setCategories((current) => editing
        ? current.map((category) => category.categoryId === saved.categoryId ? saved : category)
        : [...current, saved])
      setModalOpen(false)
      notify(editing ? 'Category updated.' : 'Category created.')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Delete "${category.name}"? Existing expenses are not deleted by the category service.`)) return
    setDeleting(category.categoryId)
    try {
      await categoryApi.remove(category.categoryId)
      setCategories((current) => current.filter((item) => item.categoryId !== category.categoryId))
      notify('Category deleted.')
    } catch (requestError) {
      notify(getErrorMessage(requestError), 'error')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <>
      <PageHeader eyebrow="Organize your spending" title="Categories" description="Create and maintain categories used to classify expenses. Categories are shared by the backend, not individually owned by a user." action={<Button onClick={openCreate}><Plus size={16} /> New category</Button>} />
      {loading ? <div className="surface"><LoadingState label="Loading categories…" /></div> : error ? <ErrorState message={error} onRetry={load} /> : categories.length ? <>
        <div className="mb-4 flex items-center justify-between text-xs text-ink/45 dark:text-white/45"><span>{categories.length} {categories.length === 1 ? 'category' : 'categories'}</span><span>Changes are saved to the category service</span></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category, index) => <article key={category.categoryId} className="surface group p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-start justify-between"><div className={`grid h-11 w-11 place-items-center rounded-[14px] ${index % 2 ? 'bg-[#f1e8dc] text-[#99613d] dark:bg-[#684932]/30 dark:text-[#e8b88b]' : 'bg-[#eaf0e7] text-moss dark:bg-lime/10 dark:text-lime'}`}><Shapes size={19} /></div><div className="flex gap-1"><button onClick={() => openEdit(category)} aria-label={`Edit ${category.name}`} title="Edit category" className="rounded-lg p-2 text-ink/35 transition hover:bg-black/[.05] hover:text-moss dark:text-white/35 dark:hover:bg-white/[.06] dark:hover:text-lime"><Pencil size={15} /></button><button onClick={() => deleteCategory(category)} disabled={deleting === category.categoryId} aria-label={`Delete ${category.name}`} title="Delete category" className="rounded-lg p-2 text-ink/35 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:text-white/35 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"><Trash2 size={15} /></button></div></div>
            <h2 className="mt-5 font-display text-lg font-bold text-ink dark:text-white">{category.name}</h2><p className="mt-1 text-xs text-ink/40 dark:text-white/40">Category ID · {category.categoryId}</p>
            <div className="mt-5 flex items-center gap-2 border-t border-black/[.05] pt-4 text-[11px] font-semibold text-ink/45 dark:border-white/[.07] dark:text-white/45"><Check size={14} className="text-emerald-600 dark:text-emerald-400" /> Available for new expenses</div>
          </article>)}
          <button onClick={openCreate} className="flex min-h-[190px] flex-col items-center justify-center rounded-2xl border border-dashed border-moss/25 bg-moss/[.025] text-center transition hover:border-moss/50 hover:bg-moss/[.05] dark:border-lime/20 dark:bg-lime/[.025] dark:hover:bg-lime/[.05]"><span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-white text-moss shadow-sm dark:bg-white/[.06] dark:text-lime"><Plus size={18} /></span><span className="text-sm font-bold text-ink/70 dark:text-white/70">Add a category</span><span className="mt-1 text-xs text-ink/40 dark:text-white/40">Create a new way to organize</span></button>
        </div>
      </> : <div className="surface"><EmptyState icon={Shapes} title="Start with a category" description="The expense API requires a category for every new transaction. Create one to get started." action={<Button onClick={openCreate}><Plus size={15} /> Create category</Button>} /></div>}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit category' : 'Create a category'} description={editing ? 'Update the shared category name.' : 'Add a category available to your SpendWise workspace.'}>
        <form onSubmit={saveCategory} className="space-y-5">
          <label className="block"><span className="mb-1.5 block text-xs font-bold text-ink/60 dark:text-white/60">Category name</span><input className="field" value={name} onChange={(event) => setName(event.target.value)} maxLength="80" autoFocus placeholder="e.g. Groceries" required /></label>
          <div className="flex justify-end gap-2"><Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button><Button loading={saving} type="submit">{editing ? 'Save changes' : 'Create category'}</Button></div>
        </form>
      </Modal>
    </>
  )
}
