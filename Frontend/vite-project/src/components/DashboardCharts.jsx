import { MapPin, TrendingUp } from 'lucide-react'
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

export function DashboardCharts({ monthChartData, destChartData, darkMode, t }) {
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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <section className="surface-card min-w-0 rounded-3xl border border-slate-200/80 p-4 shadow-sm dark:border-slate-800/80 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.revenueByMonth}
          </h2>
        </div>
        <div className="h-72 w-full min-w-0">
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

      <section className="surface-card min-w-0 rounded-3xl border border-slate-200/80 p-4 shadow-sm dark:border-slate-800/80 sm:p-5">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t.revenueByDestination}
          </h2>
        </div>
        <div className="h-72 w-full min-w-0">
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
  )
}
