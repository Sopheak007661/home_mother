import {
  FileText,
  LayoutDashboard,
  LogOut,
  Moon,
  QrCode,
  Settings,
  Sun,
  Users,
  WifiOff,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useOnlineStatus } from '../hooks/usePWAInstall'
import { PWAInstallButton } from './PWAInstallButton'

export function AppShell({ currentPage, onNavigate, title, headerAction, children }) {
  const { user, isAdmin, logout } = useAuth()
  const { lang, toggleLang, displayCurrency, toggleCurrency, darkMode, toggleDarkMode, t } =
    usePreferences()
  const isOnline = useOnlineStatus()

  const navItems = [
    { id: 'dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { id: 'invoices', label: t.navInvoices, icon: FileText },
    { id: 'qr-codes', label: t.navQrCodes, icon: QrCode },
    ...(isAdmin ? [{ id: 'users', label: t.navUsers, icon: Users }] : []),
    { id: 'settings', label: t.navSettings, icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop hover-expanding icon sidebar */}
      <aside
        aria-label="Primary"
        className="group fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col overflow-hidden border-r border-slate-200 bg-white transition-all duration-200 ease-out hover:w-[248px] dark:border-slate-800 dark:bg-slate-900 md:flex"
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
          <img
            src="/icon.svg"
            alt={t.appName}
            className="h-9 w-9 shrink-0 rounded-lg"
            referrerPolicy="no-referrer"
          />
          <span className="truncate text-sm font-semibold text-slate-900 opacity-0 transition-opacity duration-150 group-hover:opacity-100 dark:text-slate-100 whitespace-nowrap">
            {t.shortAppName}
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
                title={item.label}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                  {item.label}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <div className="mb-2 flex items-center gap-3 px-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                {user?.name}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {isAdmin ? t.adminRole : t.viewerRole}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 whitespace-nowrap"
            title={t.logout}
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate opacity-0 transition-opacity duration-150 group-hover:opacity-100">
              {t.logout}
            </span>
          </button>
        </div>
      </aside>

      {/* Main viewport offset by collapsed desktop rail */}
      <div className="flex min-h-screen flex-col md:pl-[72px]">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 md:h-16 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/icon.svg"
              alt={t.appName}
              className="h-8 w-8 shrink-0 rounded-lg md:hidden"
              referrerPolicy="no-referrer"
            />
            <h1 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100 md:text-lg whitespace-nowrap">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleCurrency}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 tabular-nums"
              title={t.currencyDisplayLabel}
            >
              {displayCurrency === 'USD' ? '$ USD' : '៛ KHR'}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              title={t.languageLabel}
            >
              {lang === 'km' ? 'ខ្មែរ' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 shrink-0"
              aria-label={darkMode ? t.lightMode : t.darkMode}
              title={darkMode ? t.lightMode : t.darkMode}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
            {headerAction}
          </div>
        </header>

        {!isOnline && (
          <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200 md:px-6">
            <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.offlineNotice}</span>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-5 pb-24 md:px-6 md:py-6 md:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile fixed bottom navigation (<= 64px high) */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch justify-around border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon
          const active = currentPage === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-teal-700 dark:text-teal-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
