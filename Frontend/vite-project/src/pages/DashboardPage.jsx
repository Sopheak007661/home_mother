import {
  CheckCircle2,
  Clock,
  MapPin,
  Share2,
  TrendingUp,
  Truck,
  Wallet,
} from 'lucide-react'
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

export function DashboardPage({ refreshKey = 0 }) {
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
  }, [load, refreshKey])

  const money = (usd) => formatFromUsd(usd, displayCurrency, exchangeRate, lang)

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="surface-card h-32 animate-pulse rounded-3xl border border-slate-200/80 p-5 dark:border-slate-800/80"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="surface-card h-80 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80" />
          <div className="surface-card h-80 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="surface-card rounded-3xl border border-red-200 p-8 text-center shadow-sm dark:border-red-900/70">
        <p className="text-base font-medium text-red-700 dark:text-red-300">{error}</p>
        <button
          type="button"
          onClick={load}
          className="btn-accent mt-5 min-h-[50px] rounded-2xl px-6 text-base font-bold"
        >
          {t.retry}
        </button>
      </div>
    )
  }

  if (!data || data.item_count === 0) {
    return (
      <div className="surface-card rounded-3xl border border-slate-200/80 p-12 text-center shadow-sm dark:border-slate-800/80">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          <Truck className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mt-4 text-lg font-bold text-slate-700 dark:text-slate-300">{t.noData}</p>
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

  const axisColor = darkMode ? '#cbd5e1' : '#334155'
  const gridColor = darkMode ? '#334155' : '#e2e8f0'
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0f172a' : '#ffffff',
    borderColor: darkMode ? '#475569' : '#cbd5e1',
    color: darkMode ? '#f1f5f9' : '#0f172a',
    borderRadius: '16px',
    fontSize: '14px',
  }

  const paidColor = '#16a34a'
  const unpaidColor = '#ea580c'

  return (
    <div className="space-y-6">
      {/* Friendly rounded soft-color KPI cards using real data only */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card animate-slide-up rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80">
          <div className="flex items-center gap-3.5">
            <span className="accent-soft-bg flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl">
              <Wallet className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {t.totalAmount}
              </p>
              <p className="mt-0.5 truncate text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums md:text-[26px]">
                {money(data.total_usd)}
              </p>
            </div>
          </div>
        </div>

        <div className="animate-slide-up rounded-3xl border border-emerald-200/90 bg-emerald-50/95 p-5 shadow-sm backdrop-blur-sm dark:border-emerald-900/80 dark:bg-emerald-950/75">
          <div className="flex items-center gap-3.5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-sm">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                {t.paidAmount}
              </p>
              <p className="mt-0.5 truncate text-2xl font-extrabold text-emerald-700 dark:text-emerald-200 tabular-nums md:text-[26px]">
                {money(data.paid_usd)}
              </p>
            </div>
          </div>
        </div>

        <div className="animate-slide-up rounded-3xl border border-orange-200/90 bg-orange-50/95 p-5 shadow-sm backdrop-blur-sm dark:border-orange-900/80 dark:bg-orange-950/75">
          <div className="flex items-center gap-3.5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-sm">
              <Clock className="h-8 w-8" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-orange-800 dark:text-orange-300">
                {t.unpaidAmount}
              </p>
              <p className="mt-0.5 truncate text-2xl font-extrabold text-orange-700 dark:text-orange-200 tabular-nums md:text-[26px]">
                {money(data.unpaid_usd)}
              </p>
            </div>
          </div>
        </div>

        <div className="animate-slide-up rounded-3xl border border-blue-200/90 bg-blue-50/95 p-5 shadow-sm backdrop-blur-sm dark:border-blue-900/80 dark:bg-blue-950/75">
          <div className="flex items-center gap-3.5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm">
              <Truck className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-blue-800 dark:text-blue-300">
                {t.invoiceCount}
              </p>
              <p className="mt-0.5 text-2xl font-extrabold text-blue-900 dark:text-blue-100 tabular-nums md:text-[26px]">
                {formatNumber(data.invoice_count, lang)}
              </p>
              <p className="text-xs font-semibold text-blue-700/80 dark:text-blue-300 tabular-nums">
                {formatNumber(data.item_count, lang)} {t.tripCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Simple friendly charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="surface-card rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.revenueByMonth}
            </h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthChartData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 13 }} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} width={64} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '13px', fontWeight: 600 }} />
                <Bar dataKey="paid" name={t.paid} stackId="a" fill={paidColor} radius={[0, 0, 6, 6]} />
                <Bar dataKey="unpaid" name={t.unpaid} stackId="a" fill={unpaidColor} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="surface-card rounded-3xl border border-slate-200/80 p-5 shadow-sm dark:border-slate-800/80">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.revenueByDestination}
            </h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={destChartData}
                layout="vertical"
                margin={{ top: 8, right: 12, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tick={{ fill: axisColor, fontSize: 12 }} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={98}
                  tick={{ fill: axisColor, fontSize: 13 }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '13px', fontWeight: 600 }} />
                <Bar dataKey="paid" name={t.paid} stackId="b" fill={paidColor} />
                <Bar dataKey="unpaid" name={t.unpaid} stackId="b" fill={unpaidColor} radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Share Summary Action */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="surface-card inline-flex min-h-[50px] items-center gap-2.5 rounded-2xl border border-slate-300/90 px-5 text-base font-bold text-slate-800 shadow-xs transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <Share2 className="h-5 w-5" aria-hidden="true" />
          <span>{t.shareTable}</span>
        </button>
      </div>

      {/* Clean roomy tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="surface-card overflow-hidden rounded-3xl border border-slate-200/80 shadow-sm dark:border-slate-800/80">
          <div className="border-b border-slate-200/80 px-5 py-4 dark:border-slate-800/80">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.revenueByMonth}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-base">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-left text-sm font-bold text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">{t.month}</th>
                  <th className="px-4 py-3.5 text-right text-emerald-700 dark:text-emerald-400">
                    {t.paid}
                  </th>
                  <th className="px-4 py-3.5 text-right text-orange-700 dark:text-orange-400">
                    {t.unpaid}
                  </th>
                  <th className="px-4 py-3.5 text-right">{t.total}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {(data.by_month || []).map((row) => (
                  <tr key={row.month} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap">
                      {formatMonth(row.month, lang)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                      {money(row.paid_usd)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-orange-700 dark:text-orange-400 tabular-nums whitespace-nowrap">
                      {money(row.unpaid_usd)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums whitespace-nowrap">
                      {money(row.total_usd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="surface-card overflow-hidden rounded-3xl border border-slate-200/80 shadow-sm dark:border-slate-800/80">
          <div className="border-b border-slate-200/80 px-5 py-4 dark:border-slate-800/80">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {t.revenueByDestination}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-base">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-left text-sm font-bold text-slate-600 dark:border-slate-800/80 dark:bg-slate-950/60 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3.5">{t.destination}</th>
                  <th className="px-4 py-3.5 text-right text-emerald-700 dark:text-emerald-400">
                    {t.paid}
                  </th>
                  <th className="px-4 py-3.5 text-right text-orange-700 dark:text-orange-400">
                    {t.unpaid}
                  </th>
                  <th className="px-4 py-3.5 text-right">{t.total}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {(data.by_destination || []).map((row) => (
                  <tr
                    key={row.province_id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3.5 font-semibold whitespace-nowrap">
                      {lang === 'km' ? row.name_km : row.name_en}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap">
                      {money(row.paid_usd)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-orange-700 dark:text-orange-400 tabular-nums whitespace-nowrap">
                      {money(row.unpaid_usd)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums whitespace-nowrap">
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
              <img
                src="/icon.svg"
                alt=""
                className="h-11 w-11 rounded-xl"
                referrerPolicy="no-referrer"
              />
              <div>
                <h2 className="text-lg font-bold">{t.appName}</h2>
                <p className="text-xs text-slate-500">
                  {t.revenueByMonth} · {t.revenueByDestination}
                </p>
              </div>
            </div>
            <div className="text-right text-sm tabular-nums">
              <p className="font-bold">
                {t.totalAmount}: {money(data.total_usd)}
              </p>
              <p className="font-semibold text-emerald-700">
                {t.paid}: {money(data.paid_usd)}
              </p>
              <p className="font-semibold text-orange-700">
                {t.unpaid}: {money(data.unpaid_usd)}
              </p>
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
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatNumber(row.item_count, lang)}
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-emerald-700 tabular-nums">
                    {money(row.paid_usd)}
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-orange-700 tabular-nums">
                    {money(row.unpaid_usd)}
                  </td>
                  <td className="px-3 py-2 text-right font-bold tabular-nums">
                    {money(row.total_usd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ShareExportModal>
    </div>
  )
}
