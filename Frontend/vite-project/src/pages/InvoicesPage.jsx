import {
  CheckCircle2,
  Circle,
  Eye,
  Pencil,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { InvoiceFormModal } from '../components/InvoiceFormModal'
import { ShareExportModal } from '../components/ShareExportModal'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { formatDate, formatFromUsd, formatNativeMoney, formatNumber } from '../lib/format'

export function InvoicesPage() {
  const { isAdmin, exchangeRate } = useAuth()
  const { lang, displayCurrency, t } = usePreferences()

  const [invoices, setInvoices] = useState([])
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [provinces, setProvinces] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [currencyFilter, setCurrencyFilter] = useState('')
  const [page, setPage] = useState(1)

  const [formTarget, setFormTarget] = useState(null) // undefined = closed, null = create, obj = edit
  const [formOpen, setFormOpen] = useState(false)
  const [viewing, setViewing] = useState(null)
  const [sharing, setSharing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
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
  }, [loadInvoices])

  useEffect(() => {
    api
      .provinces()
      .then((res) => setProvinces(res?.data || []))
      .catch(() => {})
  }, [])

  const clearFilters = () => {
    setSearch('')
    setFromDate('')
    setToDate('')
    setCurrencyFilter('')
    setPage(1)
  }

  const handleToggleItemPaid = async (invoice, item) => {
    setActionError('')
    try {
      await api.updateItemPayment(invoice.id, item.id, !item.is_paid)
      const fresh = await api.invoice(invoice.id)
      const updated = fresh?.data
      if (updated) {
        setViewing(updated)
        setInvoices((prev) => prev.map((inv) => (inv.id === updated.id ? updated : inv)))
      }
    } catch (err) {
      setActionError(getErrorMessage(err, t))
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
    } catch (err) {
      setActionError(getErrorMessage(err, t))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  const statusText = (status) => {
    if (status === 'paid') return { label: t.paid, cls: 'text-emerald-700 dark:text-emerald-400' }
    if (status === 'partial') return { label: t.partial, cls: 'text-amber-700 dark:text-amber-400' }
    return { label: t.unpaid, cls: 'text-red-700 dark:text-red-400' }
  }

  const displayInvoiceTotal = (inv) =>
    displayCurrency === 'KHR'
      ? formatFromUsd(inv.total_fee_usd, 'KHR', inv.exchange_rate || exchangeRate, lang)
      : formatFromUsd(inv.total_fee_usd, 'USD', inv.exchange_rate || exchangeRate, lang)

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            {t.search}
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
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
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-end">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.fromDate}
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value)
                setPage(1)
              }}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.toDate}
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value)
                setPage(1)
              }}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              {t.currency}
            </label>
            <select
              value={currencyFilter}
              onChange={(e) => {
                setCurrencyFilter(e.target.value)
                setPage(1)
              }}
              className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="">{t.allCurrencies}</option>
              <option value="USD">USD</option>
              <option value="KHR">KHR</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(search || fromDate || toDate || currencyFilter) && (
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 whitespace-nowrap"
            >
              {t.clear}
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setFormTarget(null)
                setFormOpen(true)
              }}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t.newInvoice}</span>
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {actionError}
        </div>
      )}

      {/* List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            <button
              type="button"
              onClick={loadInvoices}
              className="mt-4 min-h-[42px] rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
            >
              {t.retry}
            </button>
          </div>
        ) : invoices.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">{t.noInvoices}</p>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setFormTarget(null)
                  setFormOpen(true)
                }}
                className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white hover:bg-teal-800"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.newInvoice}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">{t.invoiceNo}</th>
                  <th className="px-4 py-3">{t.invoiceDate}</th>
                  <th className="px-4 py-3">{t.customerName}</th>
                  <th className="px-4 py-3 text-right">{t.tripCount}</th>
                  <th className="px-4 py-3 text-right">{t.total}</th>
                  <th className="px-4 py-3">{t.status}</th>
                  <th className="px-4 py-3 text-right">{t.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {invoices.map((inv) => {
                  const st = statusText(inv.payment_status)
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                        {inv.invoice_no}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDate(inv.invoice_date, lang)}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {inv.customer_name}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                        {formatNumber(inv.items?.length || 0, lang)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap">
                        {displayInvoiceTotal(inv)}
                      </td>
                      <td className={`px-4 py-3 font-medium whitespace-nowrap ${st.cls}`}>
                        {st.label}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewing(inv)}
                            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            title={t.view}
                            aria-label={t.view}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSharing(inv)}
                            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-teal-700 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/50"
                            title={t.shareInvoice}
                            aria-label={t.shareInvoice}
                          >
                            <Share2 className="h-4 w-4" />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setFormTarget(inv)
                                  setFormOpen(true)
                                }}
                                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                title={t.edit}
                                aria-label={t.edit}
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(inv)}
                                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                                title={t.delete}
                                aria-label={t.delete}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              {t.pageOf} {formatNumber(meta.current_page, lang)} / {formatNumber(meta.last_page, lang)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={meta.current_page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {t.previousPage}
              </button>
              <button
                type="button"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {t.nextPage}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* View Detail Modal */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {viewing.invoice_no}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatDate(viewing.invoice_date, lang)} · {viewing.customer_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label={t.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-5">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-200 text-left text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    <tr>
                      <th className="py-2 pr-3">{t.truckPlate}</th>
                      <th className="py-2 pr-3">{t.origin} → {t.destination}</th>
                      <th className="py-2 pr-3">{t.goodsType}</th>
                      <th className="py-2 pr-3 text-right">{t.fee}</th>
                      <th className="py-2 text-right">{t.status}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {(viewing.items || []).map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-3 font-medium tabular-nums whitespace-nowrap">
                          {item.truck_plate}
                        </td>
                        <td className="py-3 pr-3 whitespace-nowrap">
                          {(lang === 'km'
                            ? item.origin_province?.name_km
                            : item.origin_province?.name_en) || '—'}{' '}
                          →{' '}
                          {(lang === 'km'
                            ? item.destination_province?.name_km
                            : item.destination_province?.name_en) || '—'}
                        </td>
                        <td className="py-3 pr-3">{item.goods_type}</td>
                        <td className="py-3 pr-3 text-right font-medium tabular-nums whitespace-nowrap">
                          {formatNativeMoney(item.fee, viewing.currency, lang)}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          {isAdmin ? (
                            <button
                              type="button"
                              onClick={() => handleToggleItemPaid(viewing, item)}
                              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium ${
                                item.is_paid
                                  ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400'
                                  : 'border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-800 dark:text-amber-400'
                              }`}
                            >
                              {item.is_paid ? (
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>{item.is_paid ? t.paid : t.unpaid}</span>
                            </button>
                          ) : (
                            <span
                              className={`font-medium ${
                                item.is_paid
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {item.is_paid ? t.paid : t.unpaid}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400 tabular-nums">
                  {t.exchangeRate}: {formatNumber(viewing.exchange_rate, lang)} ៛
                </p>
                <div className="text-right tabular-nums">
                  <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {t.total}: {formatNativeMoney(viewing.total_fee, viewing.currency, lang)}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.paid}: {formatFromUsd(viewing.paid_total_usd, displayCurrency, viewing.exchange_rate, lang)} ·{' '}
                    {t.unpaid}: {formatFromUsd(viewing.unpaid_total_usd, displayCurrency, viewing.exchange_rate, lang)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSharing(viewing)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-medium text-white hover:bg-teal-800"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.shareInvoice}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Invoice Image / PDF Modal */}
      <ShareExportModal
        open={Boolean(sharing)}
        title={sharing ? `${t.shareInvoice} · ${sharing.invoice_no}` : t.shareInvoice}
        filename={sharing ? sharing.invoice_no : 'invoice'}
        onClose={() => setSharing(null)}
      >
        {sharing && (
          <div className="space-y-5 text-slate-900">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <img src="/icon.svg" alt="" className="h-11 w-11 rounded-lg" referrerPolicy="no-referrer" />
                <div>
                  <h2 className="text-lg font-bold">{t.appName}</h2>
                  <p className="text-sm text-slate-600">{sharing.customer_name}</p>
                </div>
              </div>
              <div className="text-right text-sm tabular-nums">
                <p className="font-bold">{sharing.invoice_no}</p>
                <p className="text-slate-600">{formatDate(sharing.invoice_date, lang)}</p>
              </div>
            </div>

            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-50 text-left">
                  <th className="px-3 py-2">{t.truckPlate}</th>
                  <th className="px-3 py-2">{t.origin} → {t.destination}</th>
                  <th className="px-3 py-2">{t.goodsType}</th>
                  <th className="px-3 py-2 text-right">{t.fee}</th>
                  <th className="px-3 py-2 text-right">{t.status}</th>
                </tr>
              </thead>
              <tbody>
                {(sharing.items || []).map((item) => (
                  <tr key={item.id} className="border-b border-slate-200">
                    <td className="px-3 py-2 tabular-nums whitespace-nowrap">{item.truck_plate}</td>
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
                      className={`px-3 py-2 text-right font-medium whitespace-nowrap ${
                        item.is_paid ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.is_paid ? t.paid : t.unpaid}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex items-center justify-between pt-2 text-sm tabular-nums">
              <span className="text-slate-500">
                {t.exchangeRate}: {formatNumber(sharing.exchange_rate, lang)} ៛ / $1
              </span>
              <div className="text-right">
                <p className="text-lg font-bold">
                  {t.total}: {formatNativeMoney(sharing.total_fee, sharing.currency, lang)}
                </p>
                <p className="text-xs text-slate-600">
                  USD: {formatFromUsd(sharing.total_fee_usd, 'USD', sharing.exchange_rate, lang)}
                </p>
              </div>
            </div>
          </div>
        )}
      </ShareExportModal>

      {formOpen && (
        <InvoiceFormModal
          invoice={formTarget}
          provinces={provinces}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false)
            loadInvoices()
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.confirmDeleteTitle}
        message={`${t.deleteInvoiceConfirm} (${deleteTarget?.invoice_no || ''})`}
        confirmLabel={deleting ? t.deleting : t.delete}
        cancelLabel={t.cancel}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
