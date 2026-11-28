import { LoaderCircle, X } from 'lucide-react'

export function Button({ children, variant = 'primary', className = '', loading = false, disabled = false, ...props }) {
  const styles = {
    primary: 'bg-moss text-white hover:bg-[#234938] dark:bg-lime dark:text-[#142018] dark:hover:bg-[#d0f18e]',
    secondary: 'border border-black/10 bg-white text-ink hover:bg-black/[.03] dark:border-white/10 dark:bg-white/[.04] dark:text-white dark:hover:bg-white/[.08]',
    ghost: 'text-ink/65 hover:bg-black/[.04] dark:text-white/65 dark:hover:bg-white/[.06]',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  }
  return (
    <button className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-55 ${styles[variant]} ${className}`} disabled={loading || disabled} {...props}>
      {loading && <LoaderCircle size={16} className="animate-spin" />}
      {children}
    </button>
  )
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink dark:text-white md:text-[2.15rem]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/55 dark:text-white/55">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function LoadingState({ label = 'Loading your data…' }) {
  return (
    <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-ink/55 dark:text-white/55">
      <LoaderCircle size={19} className="animate-spin text-moss dark:text-lime" />
      {label}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="surface flex flex-col items-start gap-3 p-6">
      <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">{message}</p>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && <div className="mb-4 rounded-2xl bg-moss/[.08] p-3 text-moss dark:bg-lime/10 dark:text-lime"><Icon size={22} /></div>}
      <h3 className="font-display text-base font-bold text-ink dark:text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-ink/50 dark:text-white/50">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, description, children, size = 'max-w-lg' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#101814]/55 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="modal-title" className={`surface my-auto w-full ${size} animate-[modal-in_.18s_ease-out] p-6 md:p-7`}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="modal-title" className="font-display text-xl font-bold text-ink dark:text-white">{title}</h2>
            {description && <p className="mt-1 text-sm text-ink/50 dark:text-white/50">{description}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-ink/45 transition hover:bg-black/[.05] dark:text-white/45 dark:hover:bg-white/[.08]" aria-label="Close dialog"><X size={18} /></button>
        </div>
        {children}
      </section>
    </div>
  )
}

export function formatMoney(value, currency = 'INR') {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!value) return '—'
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(value)) ? new Date(`${value}T12:00:00`) : new Date(value)
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat(undefined, options).format(date)
}

export function Avatar({ name, size = 'md' }) {
  const initials = (name || '?').trim().slice(0, 2).toUpperCase()
  return <div className={`flex shrink-0 items-center justify-center rounded-full bg-lime font-bold text-moss ${size === 'sm' ? 'h-8 w-8 text-[11px]' : 'h-10 w-10 text-xs'}`}>{initials}</div>
}
