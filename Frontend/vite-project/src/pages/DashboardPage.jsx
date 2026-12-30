import { CheckCircle2, Clock, Share2, Truck, Wallet } from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { api, getErrorMessage } from '../lib/api'
import { readDashboardCache, writeDashboardCache } from '../lib/dashboardCache'
import { formatFromUsd, formatMonth, formatNumber, toChartNumber } from '../lib/format'

const DashboardCharts = lazy(() =>
  import('../components/DashboardCharts').then((m) => ({ default: m.DashboardCharts }))
)
const ShareExportModal = lazy(() =>
  import('../components/ShareExportModal').then((m) => ({ default: m.ShareExportModal }))
)

export function DashboardPage({ refreshKey = 0 }) {
  const { user, exchangeRate } = useAuth()
  const { lang, displayCurrency, darkMode, t } = usePreferences()
  const userId = user?.id ?? null
  const [data, setData] = useState(() => readDashboardCache(userId)?.data ?? null)
  const [loading, setLoading] = useState(() => !readDashboardCache(userId)?.data)
  const [error, setError] = useState('')
  const [shareOpen, setShareOpen] = useState(false)

  const load = useCallback(async () => {
    const cached = readDashboardCache(userId)?.data ?? null
    if (!cached) {
      setLoading(true)
    }
    setError('')
    try {
      const res = await api.dashboard()
      const fresh = res?.data ?? null
      setData(fresh)
      if (fresh && userId) {
        writeDashboardCache(userId, fresh)
      }
    } catch (err) {
      // Keep showing cached data if a background refresh fails transiently.
      if (!cached) {
        setError(getErrorMessage(err, t))
      }
    } finally {
      setLoading(false)
    }
  }, [userId, t])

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

      {/* Lazy-loaded simple charts */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="surface-card h-80 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80" />
            <div className="surface-card h-80 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80" />
          </div>
        }
      >
        <DashboardCharts
          monthChartData={monthChartData}
          destChartData={destChartData}
          darkMode={darkMode}
          t={t}
        />
      </Suspense>

      {/* Share Summary Action */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="surface-card inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-300/90 px-5 text-base font-bold text-slate-800 shadow-xs transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800 sm:w-auto"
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

      {/* Share Summary Table Modal (lazy loaded) */}
      {shareOpen && (
        <Suspense fallback={null}>
          <ShareExportModal
            open={shareOpen}
            title={t.shareTable}
            filename="transport-summary-report"
            onClose={() => setShareOpen(false)}
          >
            <div className="space-y-4 text-slate-900 sm:space-y-5">
              <div className="flex flex-col gap-3 border-b border-slate-200 pb-3.5 sm:flex-row sm:items-center sm:justify-between sm:pb-4">
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src="/icon.svg"
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-xl sm:h-11 sm:w-11"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <h2 className="text-base font-bold leading-snug sm:text-lg">{t.appName}</h2>
                    <p className="text-xs text-slate-500">
                      {t.revenueByMonth} · {t.revenueByDestination}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-slate-50 px-3 py-2 text-sm tabular-nums sm:block sm:shrink-0 sm:bg-transparent sm:p-0 sm:text-right">
                  <p className="font-bold whitespace-nowrap">
                    {t.totalAmount}: {money(data.total_usd)}
                  </p>
                  <p className="font-semibold text-emerald-700 whitespace-nowrap">
                    {t.paid}: {money(data.paid_usd)}
                  </p>
                  <p className="font-semibold text-orange-700 whitespace-nowrap">
                    {t.unpaid}: {money(data.unpaid_usd)}
                  </p>
                </div>
              </div>

              {/* Mobile summary rows */}
              <div className="space-y-2.5 sm:hidden">
                {(data.by_destination || []).map((row) => (
                  <div
                    key={row.province_id}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-sm"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="min-w-0 truncate font-bold text-slate-900">
                        {lang === 'km' ? row.name_km : row.name_en}
                      </p>
                      <p className="shrink-0 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        {money(row.total_usd)}
                      </p>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs tabular-nums">
                      <span className="text-slate-600">
                        {formatNumber(row.item_count, lang)} {t.tripCount}
                      </span>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        <span className="font-semibold text-emerald-700">
                          {t.paid}: {money(row.paid_usd)}
                        </span>
                        <span className="font-semibold text-orange-700">
                          {t.unpaid}: {money(row.unpaid_usd)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tablet / Desktop table */}
              <div className="hidden overflow-x-auto sm:block">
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
                        <td className="px-3 py-2 text-right font-medium text-emerald-700 tabular-nums whitespace-nowrap">
                          {money(row.paid_usd)}
                        </td>
                        <td className="px-3 py-2 text-right font-medium text-orange-700 tabular-nums whitespace-nowrap">
                          {money(row.unpaid_usd)}
                        </td>
                        <td className="px-3 py-2 text-right font-bold tabular-nums whitespace-nowrap">
                          {money(row.total_usd)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </ShareExportModal>
        </Suspense>
      )}
    </div>
  )
}
