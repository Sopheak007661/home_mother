import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { AppShell } from './components/AppShell'
import { BackgroundStudioModal } from './components/BackgroundStudio'
import { SuccessCheckOverlay } from './components/SuccessCheckOverlay'
import { AuthProvider, useAuth } from './context/AuthContext'
import { PreferencesProvider, usePreferences } from './context/PreferencesContext'
import { api } from './lib/api'

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
)
const InvoicesPage = lazy(() =>
  import('./pages/InvoicesPage').then((m) => ({ default: m.InvoicesPage }))
)
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const QrCodesPage = lazy(() =>
  import('./pages/QrCodesPage').then((m) => ({ default: m.QrCodesPage }))
)
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
)
const UsersPage = lazy(() => import('./pages/UsersPage').then((m) => ({ default: m.UsersPage })))
const InvoiceFormModal = lazy(() =>
  import('./components/InvoiceFormModal').then((m) => ({ default: m.InvoiceFormModal }))
)

function PageSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="surface-card h-28 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80"
          />
        ))}
      </div>
      <div className="surface-card h-64 animate-pulse rounded-3xl border border-slate-200/80 dark:border-slate-800/80" />
    </div>
  )
}

function AppContent() {
  const { user, isAdmin, checking } = useAuth()
  const { t } = usePreferences()
  const [page, setPage] = useState('dashboard')
  const [provinces, setProvinces] = useState([])
  const [suggestions, setSuggestions] = useState({ customers: [], plates: [], goods: [] })
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [suggestionsKey, setSuggestionsKey] = useState(0)
  const [successInfo, setSuccessInfo] = useState(null)

  // Fetch provinces once per admin session.
  useEffect(() => {
    if (!user || !isAdmin) return undefined
    let active = true
    api
      .provinces()
      .then((res) => {
        if (active) setProvinces(res?.data || [])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user, isAdmin])

  const loadSuggestions = useCallback(async () => {
    if (!user || !isAdmin) return
    try {
      const res = await api.invoiceSuggestions()
      if (res?.data) {
        setSuggestions(res.data)
      }
    } catch {
      // Keep existing suggestions if request fails transiently
    }
  }, [user, isAdmin])

  useEffect(() => {
    loadSuggestions()
  }, [loadSuggestions, suggestionsKey])

  const notifySuccess = useCallback(
    (subtitle) => {
      setSuccessInfo({
        title: t.savedSuccessTitle,
        subtitle,
      })
    },
    [t.savedSuccessTitle]
  )

  if (checking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        <img
          src="/icon.svg"
          alt={t.appName}
          className="h-14 w-14 rounded-2xl shadow-sm"
          referrerPolicy="no-referrer"
        />
        <p className="text-base font-semibold">{t.loading}</p>
      </div>
    )
  }

  if (!user) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950" />}>
        <LoginPage />
      </Suspense>
    )
  }

  const effectivePage = page === 'users' && !isAdmin ? 'dashboard' : page

  const titles = {
    dashboard: t.navDashboard,
    invoices: t.navInvoices,
    'qr-codes': t.navQrCodes,
    users: t.usersTitle,
    settings: t.settingsTitle,
  }

  const handleGlobalSaved = () => {
    setNewInvoiceOpen(false)
    setRefreshKey((k) => k + 1)
    setSuggestionsKey((k) => k + 1)
    notifySuccess(t.invoiceSavedSubtitle)
  }

  return (
    <>
      <AppShell
        currentPage={effectivePage}
        onNavigate={setPage}
        onNewInvoice={() => setNewInvoiceOpen(true)}
        title={titles[effectivePage]}
      >
        <Suspense fallback={<PageSkeleton />}>
          {effectivePage === 'dashboard' && <DashboardPage refreshKey={refreshKey} />}
          {effectivePage === 'invoices' && (
            <InvoicesPage
              refreshKey={refreshKey}
              provinces={provinces}
              suggestions={suggestions}
              onSaved={() => {
                setRefreshKey((k) => k + 1)
                setSuggestionsKey((k) => k + 1)
                notifySuccess(t.invoiceSavedSubtitle)
              }}
              onDataChanged={() => {
                setRefreshKey((k) => k + 1)
              }}
              onOpenNew={() => setNewInvoiceOpen(true)}
            />
          )}
          {effectivePage === 'qr-codes' && <QrCodesPage />}
          {effectivePage === 'users' && <UsersPage />}
          {effectivePage === 'settings' && (
            <SettingsPage onSaved={() => notifySuccess(t.settingsSavedSubtitle)} />
          )}
        </Suspense>
      </AppShell>

      {isAdmin && newInvoiceOpen && (
        <Suspense fallback={null}>
          <InvoiceFormModal
            provinces={provinces}
            suggestions={suggestions}
            onSaved={handleGlobalSaved}
            onClose={() => setNewInvoiceOpen(false)}
          />
        </Suspense>
      )}

      <SuccessCheckOverlay
        open={Boolean(successInfo)}
        title={successInfo?.title}
        subtitle={successInfo?.subtitle}
        doneLabel={t.done}
        onClose={() => setSuccessInfo(null)}
      />

      <BackgroundStudioModal />
    </>
  )
}

export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </PreferencesProvider>
  )
}
