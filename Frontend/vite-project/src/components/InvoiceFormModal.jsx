import { Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'

function emptyItem(defaultOriginId = '') {
  return {
    truck_plate: '',
    origin_province_id: defaultOriginId,
    destination_province_id: '',
    goods_type: '',
    fee: '',
    is_paid: false,
  }
}

export function InvoiceFormModal({ invoice, provinces, onSaved, onClose }) {
  const { lang, t } = usePreferences()
  const isEditing = Boolean(invoice)
  const phnomPenhId = provinces[0]?.id ? String(provinces[0].id) : ''

  const [invoiceDate, setInvoiceDate] = useState(
    invoice?.invoice_date || new Date().toISOString().slice(0, 10)
  )
  const [customerName, setCustomerName] = useState(invoice?.customer_name || '')
  const [currency, setCurrency] = useState(invoice?.currency || 'USD')
  const [items, setItems] = useState(() =>
    invoice?.items?.length
      ? invoice.items.map((item) => ({
          truck_plate: item.truck_plate,
          origin_province_id: String(item.origin_province_id),
          destination_province_id: String(item.destination_province_id),
          goods_type: item.goods_type,
          fee: String(item.fee),
          is_paid: Boolean(item.is_paid),
        }))
      : [emptyItem(phnomPenhId)]
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)))
  }

  const addRow = () => setItems((prev) => [...prev, emptyItem(phnomPenhId)])
  const removeRow = (idx) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    // Never send server-owned fields (invoice_no, exchange_rate, created_by, fee_usd).
    const payload = {
      invoice_date: invoiceDate,
      customer_name: customerName.trim(),
      currency,
      items: items.map((item) => ({
        truck_plate: item.truck_plate.trim(),
        origin_province_id: Number(item.origin_province_id),
        destination_province_id: Number(item.destination_province_id),
        goods_type: item.goods_type.trim(),
        fee: String(item.fee).trim(),
        is_paid: Boolean(item.is_paid),
      })),
    }

    try {
      const res = isEditing
        ? await api.updateInvoice(invoice.id, payload)
        : await api.createInvoice(payload)
      onSaved(res?.data)
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {isEditing ? `${t.editInvoice} · ${invoice.invoice_no}` : t.newInvoice}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t.invoiceDate}
                </label>
                <input
                  type="date"
                  required
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t.customerName}
                </label>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t.currency}
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="USD">{t.currencyUsd}</option>
                  <option value="KHR">{t.currencyKhr}</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.items}</h3>
                <button
                  type="button"
                  onClick={addRow}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-teal-600 px-3 text-xs font-semibold text-teal-700 hover:bg-teal-50 dark:border-teal-500 dark:text-teal-300 dark:hover:bg-teal-950/50"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.addItem}</span>
                </button>
              </div>

              <div className="space-y-4">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-3 border-b border-slate-200 pb-4 last:border-b-0 dark:border-slate-800 sm:grid-cols-12 sm:items-end"
                  >
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t.truckPlate}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={50}
                        placeholder="3A-1234"
                        value={item.truck_plate}
                        onChange={(e) => updateItem(idx, 'truck_plate', e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t.origin}
                      </label>
                      <select
                        required
                        value={item.origin_province_id}
                        onChange={(e) => updateItem(idx, 'origin_province_id', e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="">—</option>
                        {provinces.map((p) => (
                          <option key={p.id} value={String(p.id)}>
                            {lang === 'km' ? p.name_km : p.name_en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t.destination}
                      </label>
                      <select
                        required
                        value={item.destination_province_id}
                        onChange={(e) => updateItem(idx, 'destination_province_id', e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                      >
                        <option value="">—</option>
                        {provinces.map((p) => (
                          <option key={p.id} value={String(p.id)}>
                            {lang === 'km' ? p.name_km : p.name_en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t.goodsType}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={255}
                        value={item.goods_type}
                        onChange={(e) => updateItem(idx, 'goods_type', e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                        {t.fee} ({currency})
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        required
                        pattern="^\d{1,13}(\.\d{1,2})?$"
                        placeholder={currency === 'KHR' ? '480000' : '220'}
                        value={item.fee}
                        onChange={(e) => updateItem(idx, 'fee', e.target.value)}
                        className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:col-span-2">
                      <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={item.is_paid}
                          onChange={(e) => updateItem(idx, 'is_paid', e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
                        />
                        <span>{t.paid}</span>
                      </label>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRow(idx)}
                          className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                          aria-label={t.removeItem}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {saving ? t.saving : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
