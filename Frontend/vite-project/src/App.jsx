import { useCallback, useEffect, useState } from 'react'
import { AppShell } from './components/AppShell'
import { InvoiceFormModal } from './components/InvoiceFormModal'
import { SuccessCheckOverlay } from './components/SuccessCheckOverlay'
import { AuthProvider, useAuth } from './context/AuthContext'
import { PreferencesProvider, usePreferences } from './context/PreferencesContext'
import { api } from './lib/api'
import { DashboardPage } from './pages/DashboardPage'
import { InvoicesPage } from './pages/InvoicesPage'
import { LoginPage } from './pages/LoginPage'
import { QrCodesPage } from './pages/QrCodesPage'
import { SettingsPage } from './pages/SettingsPage'
import { UsersPage } from './pages/UsersPage'

function extractSuggestions(invoices) {
  const customers = new Set()
  const plates = new Set()
  const goods = new Set()

  for (const inv of invoices || []) {
    if (inv.customer_name) customers.add(inv.customer_name.trim())
    for (const item of inv.items || []) {
      if (item.truck_plate) plates.add(item.truck_plate.trim())
      if (item.goods_type) goods.add(item.goods_type.trim())
    }
  }

  return {
    customers: Array.from(customers),
    plates: Array.from(plates),
    goods: Array.from(goods),
  }
}

function AppContent() {
  const { user, isAdmin, checking } = useAuth()
  const { t } = usePreferences()
  const [page, setPage] = useState('dashboard')
  const [provinces, setProvinces] = useState([])
  const [suggestions, setSuggestions] = useState({ customers: [], plates: [], goods: [] })
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [successInfo, setSuccessInfo] = useState(null)

  const loadMeta = useCallback(async () => {
    if (!user) return
    try {
      const [provRes, invRes] = await Promise.all([
        api.provinces(),
        api.invoices({ per_page: 100 }),
      ])
      setProvinces(provRes?.data || [])
      setSuggestions(extractSuggestions(invRes?.data || []))
    } catch {
      // Keep existing cached metadata if request fails transiently
    }
  }, [user])

  useEffect(() => {
    loadMeta()
  }, [loadMeta, refreshKey])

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
    return <LoginPage />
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
        {effectivePage === 'dashboard' && <DashboardPage refreshKey={refreshKey} />}
        {effectivePage === 'invoices' && (
          <InvoicesPage
            refreshKey={refreshKey}
            provinces={provinces}
            suggestions={suggestions}
            onSaved={() => {
              setRefreshKey((k) => k + 1)
              notifySuccess(t.invoiceSavedSubtitle)
            }}
            onOpenNew={() => setNewInvoiceOpen(true)}
          />
        )}
        {effectivePage === 'qr-codes' && <QrCodesPage />}
        {effectivePage === 'users' && <UsersPage />}
        {effectivePage === 'settings' && (
          <SettingsPage onSaved={() => notifySuccess(t.settingsSavedSubtitle)} />
        )}
      </AppShell>

      {isAdmin && newInvoiceOpen && (
        <InvoiceFormModal
          provinces={provinces}
          suggestions={suggestions}
          onSaved={handleGlobalSaved}
          onClose={() => setNewInvoiceOpen(false)}
        />
      )}

      <SuccessCheckOverlay
        open={Boolean(successInfo)}
        title={successInfo?.title}
        subtitle={successInfo?.subtitle}
        doneLabel={t.done}
        onClose={() => setSuccessInfo(null)}
      />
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
