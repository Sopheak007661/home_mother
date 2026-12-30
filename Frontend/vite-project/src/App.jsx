import { useState } from 'react'
import { AppShell } from './components/AppShell'
import { AuthProvider, useAuth } from './context/AuthContext'
import { PreferencesProvider, usePreferences } from './context/PreferencesContext'
import { DashboardPage } from './pages/DashboardPage'
import { InvoicesPage } from './pages/InvoicesPage'
import { LoginPage } from './pages/LoginPage'
import { QrCodesPage } from './pages/QrCodesPage'
import { SettingsPage } from './pages/SettingsPage'
import { UsersPage } from './pages/UsersPage'

function AppContent() {
  const { user, isAdmin, checking } = useAuth()
  const { t } = usePreferences()
  const [page, setPage] = useState('dashboard')

  if (checking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300">
        <img
          src="/icon.svg"
          alt={t.appName}
          className="h-12 w-12 rounded-xl"
          referrerPolicy="no-referrer"
        />
        <p className="text-sm font-medium">{t.loading}</p>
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

  return (
    <AppShell currentPage={effectivePage} onNavigate={setPage} title={titles[effectivePage]}>
      {effectivePage === 'dashboard' && <DashboardPage />}
      {effectivePage === 'invoices' && <InvoicesPage />}
      {effectivePage === 'qr-codes' && <QrCodesPage />}
      {effectivePage === 'users' && <UsersPage />}
      {effectivePage === 'settings' && <SettingsPage />}
    </AppShell>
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
