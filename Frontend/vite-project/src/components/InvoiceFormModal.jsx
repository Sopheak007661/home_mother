import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { formatNativeMoney } from '../lib/format'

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

export function InvoiceFormModal({
  invoice,
  provinces = [],
  suggestions = { customers: [], plates: [], goods: [] },
  onSaved,
  onClose,
}) {
  const { lang, t } = usePreferences()
  const isEditing = Boolean(invoice)
  const defaultOriginId = provinces[0]?.id ? String(provinces[0].id) : ''

  const [step, setStep] = useState(1)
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
      : [emptyItem(defaultOriginId)]
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)))
  }

  const addRow = () => setItems((prev) => [...prev, emptyItem(defaultOriginId)])
  const removeRow = (idx) =>
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev))

  const grandTotal = useMemo(() => {
    return items.reduce((sum, row) => {
      const val = Number(row.fee)
      return Number.isFinite(val) && val > 0 ? sum + val : sum
    }, 0)
  }, [items])

  const filteredCustomers = useMemo(() => {
    const q = customerName.trim().toLowerCase()
    const list = suggestions.customers || []
    if (!q) return list.slice(0, 8)
    return list.filter((c) => c.toLowerCase().includes(q) && c !== customerName.trim()).slice(0, 6)
  }, [suggestions.customers, customerName])

  const validateStep = (targetStep) => {
    setError('')
    if (targetStep === 1) {
      if (!customerName.trim() || !invoiceDate) {
        setError(t.err422)
        return false
      }
    }
    if (targetStep === 2) {
      const incomplete = items.some(
        (row) =>
          !row.truck_plate.trim() ||
          !row.origin_province_id ||
          !row.destination_province_id ||
          !row.goods_type.trim()
      )
      if (incomplete) {
        setError(t.err422)
        return false
      }
    }
    if (targetStep === 3) {
      const invalidFee = items.some((row) => !/^\d{1,13}(\.\d{1,2})?$/.test(String(row.fee).trim()))
      if (invalidFee) {
        setError(t.err422)
        return false
      }
    }
    return true
  }

  const goNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(3, s + 1))
    }
  }

  const goBack = () => {
    setError('')
    setStep((s) => Math.max(1, s - 1))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return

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

  const steps = [
    { id: 1, label: t.stepCustomer, icon: User },
    { id: 2, label: t.stepTruck, icon: Truck },
    { id: 3, label: t.stepPrice, icon: Banknote },
  ]

  const provinceName = (id) => {
    const found = provinces.find((p) => String(p.id) === String(id))
    if (!found) return '—'
    return lang === 'km' ? found.name_km : found.name_en
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-slide-up flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5 sm:py-4">
          <h2 className="min-w-0 truncate text-lg font-bold text-slate-900 dark:text-slate-100">
            {isEditing ? `${t.editInvoice} · ${invoice.invoice_no}` : t.newInvoice}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 sm:min-h-[48px] sm:min-w-[48px]"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Visual 3-step indicator */}
        <div className="grid grid-cols-3 gap-1.5 border-b border-slate-200/80 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/40 sm:gap-2 sm:px-5 sm:py-3">
          {steps.map((s) => {
            const Icon = s.icon
            const active = step === s.id
            const done = step > s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id < step || validateStep(step)) {
                    setStep(s.id)
                  }
                }}
                className={`flex min-h-[46px] min-w-0 items-center justify-center gap-1 rounded-2xl px-1.5 text-xs font-bold transition-all sm:min-h-[50px] sm:gap-2 sm:px-2 sm:text-sm ${
                  active
                    ? 'btn-accent shadow-sm'
                    : done
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300'
                      : 'bg-white text-slate-500 dark:bg-slate-900 dark:text-slate-400'
                }`}
              >
                {done ? (
                  <Check className="h-4 w-4 shrink-0 stroke-[2.6] sm:h-5 sm:w-5" aria-hidden="true" />
                ) : (
                  <Icon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
                )}
                <span className="truncate">{s.label}</span>
              </button>
            )
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {/* STEP 1: Customer, Date, Currency */}
            {step === 1 && (
              <div className="animate-slide-up space-y-5">
                <div>
                  <label className="mb-2 block text-base font-bold text-slate-800 dark:text-slate-200">
                    {t.customerName}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={255}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t.customerName}
                    className="min-h-[54px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-lg font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  {filteredCustomers.length > 0 && (
                    <div className="mt-3">
                      <p className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                        {t.recentCustomers} · {t.tapToFill}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {filteredCustomers.map((name) => (
                          <button
                            key={name}
                            type="button"
                            onClick={() => setCustomerName(name)}
                            className="min-h-[44px] rounded-2xl border border-slate-200 bg-slate-100 px-3.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-base font-bold text-slate-800 dark:text-slate-200">
                    {t.currency}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCurrency('USD')}
                      className={`min-h-[54px] rounded-2xl border-2 px-4 text-base font-bold transition-all ${
                        currency === 'USD'
                          ? 'btn-accent border-transparent shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                      }`}
                    >
                      $ USD
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrency('KHR')}
                      className={`min-h-[54px] rounded-2xl border-2 px-4 text-base font-bold transition-all ${
                        currency === 'KHR'
                          ? 'btn-accent border-transparent shadow-sm'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                      }`}
                    >
                      ៛ KHR
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-base font-bold text-slate-800 dark:text-slate-200">
                    {t.invoiceDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                    className="min-h-[54px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-lg font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Truck & Goods */}
            {step === 2 && (
              <div className="animate-slide-up space-y-4">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100">
                        <Truck className="h-5 w-5 accent-text" aria-hidden="true" />
                        {t.stepTruck} #{idx + 1}
                      </span>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRow(idx)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-red-50 px-3 text-sm font-bold text-red-600 hover:bg-red-100 dark:bg-red-950/60 dark:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          <span>{t.removeItem}</span>
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        {t.truckPlate}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={50}
                        placeholder="3A-1234"
                        value={item.truck_plate}
                        onChange={(e) => updateItem(idx, 'truck_plate', e.target.value)}
                        className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base font-semibold tabular-nums dark:border-slate-700 dark:bg-slate-900"
                      />
                      {(suggestions.plates || []).length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {suggestions.plates.slice(0, 6).map((plate) => (
                            <button
                              key={plate}
                              type="button"
                              onClick={() => updateItem(idx, 'truck_plate', plate)}
                              className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-700 tabular-nums hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {plate}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                          {t.origin}
                        </label>
                        <select
                          required
                          value={item.origin_province_id}
                          onChange={(e) => updateItem(idx, 'origin_province_id', e.target.value)}
                          className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-3 text-base font-medium dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">—</option>
                          {provinces.map((p) => (
                            <option key={p.id} value={String(p.id)}>
                              {lang === 'km' ? p.name_km : p.name_en}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                          {t.destination}
                        </label>
                        <select
                          required
                          value={item.destination_province_id}
                          onChange={(e) =>
                            updateItem(idx, 'destination_province_id', e.target.value)
                          }
                          className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-3 text-base font-medium dark:border-slate-700 dark:bg-slate-900"
                        >
                          <option value="">—</option>
                          {provinces.map((p) => (
                            <option key={p.id} value={String(p.id)}>
                              {lang === 'km' ? p.name_km : p.name_en}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        {t.goodsType}
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={255}
                        value={item.goods_type}
                        onChange={(e) => updateItem(idx, 'goods_type', e.target.value)}
                        placeholder={t.goodsType}
                        className="min-h-[52px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-base font-medium dark:border-slate-700 dark:bg-slate-900"
                      />
                      {(suggestions.goods || []).length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {suggestions.goods.slice(0, 6).map((goods) => (
                            <button
                              key={goods}
                              type="button"
                              onClick={() => updateItem(idx, 'goods_type', goods)}
                              className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                              {goods}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addRow}
                  className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 bg-white text-base font-bold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                  <span>{t.addItem}</span>
                </button>
              </div>
            )}

            {/* STEP 3: Price, Status & Save */}
            {step === 3 && (
              <div className="animate-slide-up space-y-4">
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {item.truck_plate} · {item.goods_type}
                      </p>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {provinceName(item.origin_province_id)} →{' '}
                        {provinceName(item.destination_province_id)}
                      </p>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-bold text-slate-700 dark:text-slate-300">
                        {t.fee} ({currency === 'USD' ? '$ USD' : '៛ KHR'})
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        required
                        pattern="^\d{1,13}(\.\d{1,2})?$"
                        placeholder={currency === 'KHR' ? '480000' : '220'}
                        value={item.fee}
                        onChange={(e) => updateItem(idx, 'fee', e.target.value)}
                        className="min-h-[58px] w-full rounded-2xl border border-slate-300 bg-white px-4 text-2xl font-extrabold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>

                    {/* Clear Paid (green check) vs Unpaid (orange clock) big toggle */}
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => updateItem(idx, 'is_paid', true)}
                        className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 px-3 text-base font-bold transition-all ${
                          item.is_paid
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                        }`}
                      >
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        <span>{t.paid}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateItem(idx, 'is_paid', false)}
                        className={`flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 px-3 text-base font-bold transition-all ${
                          !item.is_paid
                            ? 'border-orange-500 bg-orange-500 text-white shadow-sm'
                            : 'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/50 dark:text-orange-300'
                        }`}
                      >
                        <Clock className="h-5 w-5" aria-hidden="true" />
                        <span>{t.unpaid}</span>
                      </button>
                    </div>
                  </div>
                ))}

                <div className="accent-soft-bg flex items-center justify-between rounded-3xl px-5 py-4">
                  <span className="text-base font-bold">{t.grandTotal}</span>
                  <span className="text-2xl font-extrabold tabular-nums">
                    {formatNativeMoney(grandTotal.toFixed(2), currency, lang)}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Footer actions */}
          <div className="pb-safe flex items-center justify-between gap-2.5 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900 sm:gap-3 sm:px-5 sm:py-4">
            {step > 1 ? (
              <button
                type="button"
                onClick={goBack}
                className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-slate-100 px-5 text-base font-bold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                <span>{t.back}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="min-h-[54px] rounded-2xl border border-slate-300 bg-slate-100 px-5 text-base font-bold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {t.cancel}
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={goNext}
                className="btn-accent inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl px-6 text-base font-bold shadow-md"
              >
                <span>{t.next}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 text-base font-bold text-white shadow-md transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                <span>{saving ? t.saving : t.save}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
