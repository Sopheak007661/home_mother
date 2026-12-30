import { Share2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ShareExportModal } from '../components/ShareExportModal'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { formatFromUsd, formatMonth, formatNumber, toChartNumber } from '../lib/format'

export function DashboardPage() {
  const { exchangeRate } = useAuth()
  const { lang, displayCurrency, darkMode, t } = usePreferences()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [shareOpen, setShareOpen] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.dashboard()
      setData(res?.data ?? null)
    } catch (err) {
      setError(getErrorMessage(err, t))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    load()
  }, [load])

  const money = (usd) => formatFromUsd(usd, displayCurrency, exchangeRate, lang)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6 text-center dark:border-red-900 dark:bg-slate-900">
        <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        <button
          type="button"
          onClick={load}
          className="mt-4 min-h-[42px] rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          {t.retry}
        </button>
      </div>
    )
  }

  if (!data || data.item_count === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <p className="text-base font-medium text-slate-700 dark:text-slate-300">{t.noData}</p>
      </div>
    )
  }

  const monthChartData = (data.by_month || []).map((row) => ({
    label: formatMonth(row.month, lang),
    paid: toChartNumber(row.paid_usd, displayCurrency, exchangeRate),
    unpaid: toChartNumber(row.unpaid_usd, displayCurrency, exchangeRate),
  }))

  const destChartData = (data.by_destination || []).slice(0, 8).map((row) => ({
    label: lang === 'km' ? row.name_km : row.name_en,
    paid: toChartNumber(row.paid_usd, displayCurrency, exchangeRate),
    unpaid: toChartNumber(row.unpaid_usd, displayCurrency, exchangeRate),
  }))

  const axisColor = darkMode ? '#94a3b8' : '#475569'
  const gridColor = darkMode ? '#1e293b' : '#e2e8f0'
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
    borderColor: darkMode ? '#334155' : '#cbd5e1',
    color: darkMode ? '#f1f5f9' : '#0f172a',
    borderRadius: '8px',
    fontSize: '13px',
  }

  return (
    <div className="space-y-6">
      {/* KPI strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.totalAmount}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {money(data.total_usd)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.paidAmount}</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {money(data.paid_usd)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.unpaidAmount}</p>
          <p className="mt-2 text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
            {money(data.unpaid_usd)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.invoiceCount}</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {formatNumber(data.invoice_count, lang)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {formatNumber(data.item_count, lang)} {t.tripCount}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.revenueByMonth}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthChartData} margin={{ top: 8, right: 12, left: 4, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 12 }} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} width={64} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="paid" name={t.paid} stackId="a" fill="#0f766e" radius={[0, 0, 4, 4]} />
                <Bar dataKey="unpaid" name={t.unpaid} stackId="a" fill="#d97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.revenueByDestination}
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={destChartData}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 12, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tick={{ fill: axisColor, fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={96}
                  tick={{ fill: axisColor, fontSize: 12 }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="paid" name={t.paid} stackId="b" fill="#0f766e" />
                <Bar dataKey="unpaid" name={t.unpaid} stackId="b" fill="#d97706" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Shareable Summary Tables */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          <span>{t.shareTable}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.revenueByMonth}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">{t.month}</th>
                  <th className="px-4 py-3 text-right">{t.paid}</th>
                  <th className="px-4 py-3 text-right">{t.unpaid}</th>
                  <th className="px-4 py-3 text-right">{t.total}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(data.by_month || []).map((row) => (
                  <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {formatMonth(row.month, lang)}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                      {money(row.paid_usd)}
                    </td>
                    <td className="px-4 py-3 text-right text-amber-700 dark:text-amber-400 tabular-nums whitespace-nowrap">
                      {money(row.unpaid_usd)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap">
                      {money(row.total_usd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.revenueByDestination}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">{t.destination}</th>
                  <th className="px-4 py-3 text-right">{t.paid}</th>
                  <th className="px-4 py-3 text-right">{t.unpaid}</th>
                  <th className="px-4 py-3 text-right">{t.total}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(data.by_destination || []).map((row) => (
                  <tr key={row.province_id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {lang === 'km' ? row.name_km : row.name_en}
                    </td>
                    <td className="px-4 py-3 text-right text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                      {money(row.paid_usd)}
                    </td>
                    <td className="px-4 py-3 text-right text-amber-700 dark:text-amber-400 tabular-nums whitespace-nowrap">
                      {money(row.unpaid_usd)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap">
                      {money(row.total_usd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Share Summary Table Modal */}
      <ShareExportModal
        open={shareOpen}
        title={t.shareTable}
        filename="transport-summary-report"
        onClose={() => setShareOpen(false)}
      >
        <div className="space-y-5 text-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <img src="/icon.svg" alt="" className="h-10 w-10 rounded-lg" referrerPolicy="no-referrer" />
              <div>
                <h2 className="text-lg font-bold">{t.appName}</h2>
                <p className="text-xs text-slate-500">{t.revenueByMonth} · {t.revenueByDestination}</p>
              </div>
            </div>
            <div className="text-right text-sm tabular-nums">
              <p className="font-semibold">{t.totalAmount}: {money(data.total_usd)}</p>
              <p className="text-emerald-700">{t.paid}: {money(data.paid_usd)}</p>
              <p className="text-amber-700">{t.unpaid}: {money(data.unpaid_usd)}</p>
            </div>
          </div>

          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-50 text-left">
                <th className="px-3 py-2">{t.destination}</th>
                <th className="px-3 py-2 text-right">{t.tripCount}</th>
                <th className="px-3 py-2 text-right">{t.paid}</th>
                <th className="px-3 py-2 text-right">{t.unpaid}</th>
                <th className="px-3 py-2 text-right">{t.total}</th>
              </tr>
            </thead>
            <tbody>
              {(data.by_destination || []).map((row) => (
                <tr key={row.province_id} className="border-b border-slate-200">
                  <td className="px-3 py-2">{lang === 'km' ? row.name_km : row.name_en}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(row.item_count, lang)}</td>
                  <td className="px-3 py-2 text-right text-emerald-700 tabular-nums">{money(row.paid_usd)}</td>
                  <td className="px-3 py-2 text-right text-amber-700 tabular-nums">{money(row.unpaid_usd)}</td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">{money(row.total_usd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ShareExportModal>
    </div>
  )
}
