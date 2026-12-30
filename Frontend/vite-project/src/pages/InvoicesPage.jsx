import {
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { formatDate, formatFromUsd, formatNativeMoney, formatNumber } from '../lib/format'

const InvoiceFormModal = lazy(() =>
  import('../components/InvoiceFormModal').then((m) => ({ default: m.InvoiceFormModal }))
)
const ShareExportModal = lazy(() =>
  import('../components/ShareExportModal').then((m) => ({ default: m.ShareExportModal }))
)

export function InvoicesPage({
  refreshKey = 0,
  provinces = [],
  suggestions = { customers: [], plates: [], goods: [] },
  onSaved,
  onDataChanged,
  onOpenNew,
}) {
  const { isAdmin, exchangeRate } = useAuth()
  const { lang, displayCurrency, t } = usePreferences()

  const [invoices, setInvoices] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [currencyFilter, setCurrencyFilter] = useState('')
  const [page, setPage] = useState(1)

  const [editTarget, setEditTarget] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [sharing, setSharing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [togglingItemId, setTogglingItemId] = useState(null)
  const [actionError, setActionError] = useState('')

  const loadInvoices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.invoices({
        search: search.trim(),
        from_date: fromDate,
        to_date: toDate,
        currency: currencyFilter,
        page,
        per_page: 10,
      })
      setInvoices(res?.data || [])
      setMeta(res?.meta || { current_page: 1, last_page: 1, total: 0 })
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setLoading(false)
    }
  }, [search, fromDate, toDate, currencyFilter, page, t])

  useEffect(() => {
    loadInvoices()
  }, [loadInvoices, refreshKey])

  const clearFilters = () => {
    setSearch('')
    setFromDate('')
    setToDate('')
    setCurrencyFilter('')
    setPage(1)
  }

  const hasFilters = Boolean(search || fromDate || toDate || currencyFilter)

  const handleToggleItemPaid = async (invoice, item) => {
    if (togglingItemId === item.id) return
    setActionError('')
    setTogglingItemId(item.id)
    try {
      await api.updateItemPayment(invoice.id, item.id, !item.is_paid)
      const fresh = await api.invoice(invoice.id)
      const updated = fresh?.data
      if (updated) {
        setViewing(updated)
        setInvoices((prev) => prev.map((inv) => (inv.id === updated.id ? updated : inv)))
      }
      onDataChanged?.()
    } catch (err) {
      setActionError(getErrorMessage(err, t))
    } finally {
      setTogglingItemId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError('')
    try {
      await api.deleteInvoice(deleteTarget.id)
      setDeleteTarget(null)
      if (viewing?.id === deleteTarget.id) setViewing(null)
      loadInvoices()
      onDataChanged?.()
    } catch (err) {
      setActionError(getErrorMessage(err, t))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const renderStatusBadge = (status) => {
    if (status === 'paid') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.paid}</span>
        </span>
      )
    }
    if (status === 'partial') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-800 dark:bg-amber-950/80 dark:text-amber-300">
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.partial}</span>
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1.5 text-sm font-bold text-orange-800 dark:bg-orange-950/80 dark:text-orange-300">
        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t.unpaid}</span>
      </span>
    )
  }

  const displayInvoiceTotal = (inv) =>
    formatFromUsd(inv.total_fee_usd, displayCurrency, inv.exchange_rate || exchangeRate, lang)

  return (
    <div className="space-y-5">
      {/* Friendly search & filter card */}
      <div className="surface-card space-y-3 rounded-3xl border border-slate-200/80 p-4 shadow-sm dark:border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder={t.searchPlaceholder}
              className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white pl-11 pr-4 text-base dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`inline-flex min-h-[52px] min-w-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl border px-3.5 text-sm font-bold transition-colors ${
              showFilters || fromDate || toDate || currencyFilter
                ? 'accent-soft-bg border-transparent'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
            aria-label={t.filterBtn}
          >
            <Filter className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.filterBtn}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenNew}
              className="btn-accent hidden min-h-[52px] shrink-0 items-center gap-2 rounded-2xl px-5 text-base font-bold shadow-sm md:inline-flex"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
              <span>{t.newInvoice}</span>
            </button>
          )}
        </div>

        {(showFilters || fromDate || toDate || currencyFilter) && (
          <div className="animate-slide-up grid grid-cols-1 gap-3 border-t border-slate-200/80 pt-3 dark:border-slate-800/80 sm:grid-cols-3 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
                {t.fromDate}
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value)
                  setPage(1)
                }}
                className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
                {t.toDate}
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => {
                  setToDate(e.target.value)
                  setPage(1)
                }}
                className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600 dark:text-slate-400">
                {t.currency}
              </label>
              <select
                value={currencyFilter}
                onChange={(e) => {
                  setCurrencyFilter(e.target.value)
                  setPage(1)
                }}
                className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-white px-3 text-base dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">{t.allCurrencies}</option>
                <option value="USD">USD ($)</option>
                <option value="KHR">KHR (៛)</option>
              </select>
            </div>
            {hasFilters && (
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-slate-100 px-4 text-sm font-bold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {t.clear}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {actionError}
        </div>
      )}

      {/* Loading / Error / Empty states */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="surface-card h-28 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80"
            />
          ))}
        </div>
      ) : error ? (
        <div className="surface-card rounded-3xl border border-red-200 p-8 text-center shadow-sm dark:border-red-900">
          <p className="text-base font-medium text-red-700 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={loadInvoices}
            className="btn-accent mt-4 min-h-[50px] rounded-2xl px-6 text-base font-bold"
          >
            {t.retry}
          </button>
        </div>
      ) : invoices.length === 0 ? (
        <div className="surface-card rounded-3xl border border-slate-200/80 p-10 text-center shadow-sm dark:border-slate-800/80">
          <p className="text-lg font-bold text-slate-600 dark:text-slate-300">{t.noInvoices}</p>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenNew}
              className="btn-accent mt-5 inline-flex min-h-[52px] items-center gap-2 rounded-2xl px-6 text-base font-bold shadow-sm"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
              <span>{t.newInvoice}</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile-first friendly invoice cards */}
          <div className="space-y-3 lg:hidden">
            {invoices.map((inv) => (
              <article
                key={inv.id}
                className="surface-card animate-slide-up rounded-3xl border border-slate-200/80 p-4 shadow-sm dark:border-slate-800/80"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
                      {inv.customer_name}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      {inv.invoice_no} · {formatDate(inv.invoice_date, lang)}
                    </p>
                  </div>
                  <div className="shrink-0 whitespace-nowrap">
                    {renderStatusBadge(inv.payment_status)}
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800/70">
                  <span className="shrink-0 text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatNumber(inv.items?.length || 0, lang)} {t.tripCount}
                  </span>
                  <span className="truncate text-xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums sm:text-2xl">
                    {displayInvoiceTotal(inv)}
                  </span>
                </div>

                <div className={`mt-3 grid gap-2 ${isAdmin ? 'grid-cols-4' : 'grid-cols-2'}`}>
                  <button
                    type="button"
                    onClick={() => setViewing(inv)}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                    aria-label={t.view}
                    title={t.view}
                  >
                    <Eye className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSharing(inv)}
                    className="accent-soft-bg inline-flex min-h-[48px] items-center justify-center rounded-2xl"
                    aria-label={t.shareInvoice}
                    title={t.shareInvoice}
                  >
                    <Share2 className="h-5 w-5" />
                  </button>
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditTarget(inv)}
                        className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                        aria-label={t.edit}
                        title={t.edit}
                      >
                        <Pencil className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(inv)}
                        className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-400"
                        aria-label={t.delete}
                        title={t.delete}
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Desktop roomy table */}
          <div className="surface-card hidden overflow-hidden rounded-3xl border border-slate-200/80 shadow-sm dark:border-slate-800/80 lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-base">
                <thead className="border-b border-slate-200/80 bg-slate-50/80 text-left text-sm font-bold text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-300">
                  <tr>
                    <th className="px-5 py-4">{t.invoiceNo}</th>
                    <th className="px-5 py-4">{t.invoiceDate}</th>
                    <th className="px-5 py-4">{t.customerName}</th>
                    <th className="px-5 py-4 text-right">{t.tripCount}</th>
                    <th className="px-5 py-4 text-right">{t.total}</th>
                    <th className="px-5 py-4">{t.status}</th>
                    <th className="px-5 py-4 text-right">{t.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-4 font-semibold tabular-nums whitespace-nowrap">
                        {inv.invoice_no}
                      </td>
                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(inv.invoice_date, lang)}
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-900 dark:text-slate-100">
                        {inv.customer_name}
                      </td>
                      <td className="px-5 py-4 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {formatNumber(inv.items?.length || 0, lang)}
                      </td>
                      <td className="px-5 py-4 text-right text-lg font-extrabold tabular-nums whitespace-nowrap">
                        {displayInvoiceTotal(inv)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {renderStatusBadge(inv.payment_status)}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewing(inv)}
                            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                            title={t.view}
                            aria-label={t.view}
                          >
                            <Eye className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSharing(inv)}
                            className="accent-soft-bg inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl"
                            title={t.shareInvoice}
                            aria-label={t.shareInvoice}
                          >
                            <Share2 className="h-5 w-5" />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => setEditTarget(inv)}
                                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                                title={t.edit}
                                aria-label={t.edit}
                              >
                                <Pencil className="h-5 w-5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(inv)}
                                className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-400"
                                title={t.delete}
                                aria-label={t.delete}
                              >
                                <Trash2 className="h-5 w-5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          {meta.last_page > 1 && (
            <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/80 px-4 py-3 shadow-sm dark:border-slate-800/80 sm:px-5">
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums sm:text-base">
                {t.pageOf} {formatNumber(meta.current_page, lang)} /{' '}
                {formatNumber(meta.last_page, lang)}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={meta.current_page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="min-h-[48px] rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {t.previousPage}
                </button>
                <button
                  type="button"
                  disabled={meta.current_page >= meta.last_page}
                  onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                  className="min-h-[48px] rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  {t.nextPage}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* View Detail Modal */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-slide-up flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
                  {viewing.customer_name}
                </h2>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                  {viewing.invoice_no} · {formatDate(viewing.invoice_date, lang)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 sm:min-h-[48px] sm:min-w-[48px]"
                aria-label={t.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-auto p-5">
              {(viewing.items || []).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                      {item.truck_plate} · {item.goods_type}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                      {(lang === 'km'
                        ? item.origin_province?.name_km
                        : item.origin_province?.name_en) || '—'}{' '}
                      →{' '}
                      {(lang === 'km'
                        ? item.destination_province?.name_km
                        : item.destination_province?.name_en) || '—'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-lg font-extrabold tabular-nums whitespace-nowrap">
                      {formatNativeMoney(item.fee, viewing.currency, lang)}
                    </span>

                    {isAdmin ? (
                      <button
                        type="button"
                        disabled={togglingItemId === item.id}
                        onClick={() => handleToggleItemPaid(viewing, item)}
                        className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-4 text-sm font-bold transition-colors disabled:opacity-60 whitespace-nowrap ${
                          item.is_paid
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-orange-500 text-white hover:bg-orange-600'
                        }`}
                      >
                        {item.is_paid ? (
                          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Clock className="h-5 w-5" aria-hidden="true" />
                        )}
                        <span>{item.is_paid ? t.paid : t.unpaid}</span>
                      </button>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold whitespace-nowrap ${
                          item.is_paid
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
                        }`}
                      >
                        {item.is_paid ? (
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Clock className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>{item.is_paid ? t.paid : t.unpaid}</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}

              <div className="accent-soft-bg mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
                <p className="text-sm font-semibold tabular-nums">
                  {t.exchangeRate}: {formatNumber(viewing.exchange_rate, lang)} ៛
                </p>
                <div className="text-right tabular-nums">
                  <p className="text-xl font-extrabold">
                    {t.total}: {formatNativeMoney(viewing.total_fee, viewing.currency, lang)}
                  </p>
                  <p className="text-xs font-semibold opacity-85">
                    {t.paid}:{' '}
                    {formatFromUsd(viewing.paid_total_usd, displayCurrency, viewing.exchange_rate, lang)}{' '}
                    · {t.unpaid}:{' '}
                    {formatFromUsd(viewing.unpaid_total_usd, displayCurrency, viewing.exchange_rate, lang)}
                  </p>
                </div>
              </div>
            </div>

            <div className="pb-safe flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSharing(viewing)}
                className="btn-accent inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-base font-bold sm:w-auto"
              >
                <Share2 className="h-5 w-5" aria-hidden="true" />
                <span>{t.shareInvoice}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Invoice Image / PDF Modal (lazy loaded) */}
      {sharing && (
        <Suspense fallback={null}>
          <ShareExportModal
            open={Boolean(sharing)}
            title={`${t.shareInvoice} · ${sharing.invoice_no}`}
            filename={sharing.invoice_no}
            onClose={() => setSharing(null)}
          >
            <div className="space-y-4 text-slate-900 sm:space-y-5">
              <div className="flex flex-col gap-3 border-b border-slate-200 pb-3.5 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src="/icon.svg"
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-xl sm:h-11 sm:w-11"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <h2 className="text-base font-bold leading-snug sm:text-lg">{t.appName}</h2>
                    <p className="truncate text-sm text-slate-600">{sharing.customer_name}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm tabular-nums sm:block sm:shrink-0 sm:bg-transparent sm:p-0 sm:text-right">
                  <p className="font-bold whitespace-nowrap">{sharing.invoice_no}</p>
                  <p className="text-slate-600 whitespace-nowrap">
                    {formatDate(sharing.invoice_date, lang)}
                  </p>
                </div>
              </div>

              {/* Mobile receipt-style rows (prevents horizontal clipping on phone screens) */}
              <div className="space-y-2.5 sm:hidden">
                {(sharing.items || []).map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 tabular-nums">{item.truck_plate}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {(lang === 'km'
                            ? item.origin_province?.name_km
                            : item.origin_province?.name_en) || '—'}{' '}
                          →{' '}
                          {(lang === 'km'
                            ? item.destination_province?.name_km
                            : item.destination_province?.name_en) || '—'}
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatNativeMoney(item.fee, sharing.currency, lang)}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2 text-xs">
                      <span className="truncate text-slate-600">{item.goods_type}</span>
                      <span
                        className={`shrink-0 font-bold whitespace-nowrap ${
                          item.is_paid ? 'text-emerald-700' : 'text-orange-700'
                        }`}
                      >
                        {item.is_paid ? t.paid : t.unpaid}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet / Desktop full table */}
              <div className="hidden overflow-x-auto sm:block">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-300 bg-slate-50 text-left">
                      <th className="px-3 py-2">{t.truckPlate}</th>
                      <th className="px-3 py-2">
                        {t.origin} → {t.destination}
                      </th>
                      <th className="px-3 py-2">{t.goodsType}</th>
                      <th className="px-3 py-2 text-right">{t.fee}</th>
                      <th className="px-3 py-2 text-right">{t.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(sharing.items || []).map((item) => (
                      <tr key={item.id} className="border-b border-slate-200">
                        <td className="px-3 py-2 tabular-nums whitespace-nowrap">
                          {item.truck_plate}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          {(lang === 'km'
                            ? item.origin_province?.name_km
                            : item.origin_province?.name_en) || '—'}{' '}
                          →{' '}
                          {(lang === 'km'
                            ? item.destination_province?.name_km
                            : item.destination_province?.name_en) || '—'}
                        </td>
                        <td className="px-3 py-2">{item.goods_type}</td>
                        <td className="px-3 py-2 text-right font-medium tabular-nums whitespace-nowrap">
                          {formatNativeMoney(item.fee, sharing.currency, lang)}
                        </td>
                        <td
                          className={`px-3 py-2 text-right font-bold whitespace-nowrap ${
                            item.is_paid ? 'text-emerald-700' : 'text-orange-700'
                          }`}
                        >
                          {item.is_paid ? t.paid : t.unpaid}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-2 border-t border-slate-200 pt-3 text-sm tabular-nums sm:flex-row sm:items-center sm:justify-between sm:border-t-0 sm:pt-2">
                <span className="text-xs text-slate-500 sm:text-sm">
                  {t.exchangeRate}: {formatNumber(sharing.exchange_rate, lang)} ៛ / $1
                </span>
                <div className="flex items-baseline justify-between gap-2 sm:block sm:text-right">
                  <p className="text-base font-bold sm:text-lg whitespace-nowrap">
                    {t.total}: {formatNativeMoney(sharing.total_fee, sharing.currency, lang)}
                  </p>
                  <p className="text-xs text-slate-600 whitespace-nowrap">
                    USD: {formatFromUsd(sharing.total_fee_usd, 'USD', sharing.exchange_rate, lang)}
                  </p>
                </div>
              </div>
            </div>
          </ShareExportModal>
        </Suspense>
      )}

      {editTarget && (
        <Suspense fallback={null}>
          <InvoiceFormModal
            invoice={editTarget}
            provinces={provinces}
            suggestions={suggestions}
            onClose={() => setEditTarget(null)}
            onSaved={() => {
              setEditTarget(null)
              loadInvoices()
              onSaved?.()
            }}
          />
        </Suspense>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.confirmDeleteTitle}
        message={`${t.deleteInvoiceConfirm} (${deleteTarget?.invoice_no || ''})`}
        hint={t.confirmDeleteHint}
        confirmLabel={deleting ? t.deleting : t.delete}
        cancelLabel={t.cancel}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
