import {
  FileText,
  Home,
  Languages,
  LogOut,
  Menu,
  Moon,
  Music2,
  Palette,
  Plus,
  QrCode,
  Sun,
  Users,
  WifiOff,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { usePreferences } from '../context/PreferencesContext'
import { useOnlineStatus } from '../hooks/usePWAInstall'
import { AppearanceBackground } from './AppearanceBackground'
import { BackgroundMusicBar } from './BackgroundMusicBar'
import { PWAInstallButton } from './PWAInstallButton'

export function AppShell({ currentPage, onNavigate, onNewInvoice, title, children }) {
  const { user, isAdmin, logout } = useAuth()
  const {
    lang,
    toggleLang,
    displayCurrency,
    toggleCurrency,
    darkMode,
    toggleDarkMode,
    openStudio,
    musicPlaying,
    t,
  } = usePreferences()
  const isOnline = useOnlineStatus()
  const [moreOpen, setMoreOpen] = useState(false)

  const desktopNav = [
    {
      id: 'dashboard',
      label: t.navDashboard,
      icon: Home,
      badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300',
    },
    {
      id: 'invoices',
      label: t.navInvoices,
      icon: FileText,
      badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300',
    },
    {
      id: 'qr-codes',
      label: t.navQrCodes,
      icon: QrCode,
      badge: 'bg-violet-100 text-violet-700 dark:bg-violet-950/80 dark:text-violet-300',
    },
    ...(isAdmin
      ? [
          {
            id: 'users',
            label: t.navUsers,
            icon: Users,
            badge: 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300',
          },
        ]
      : []),
    {
      id: 'settings',
      label: t.navSettings,
      icon: Palette,
      badge: 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300',
    },
  ]

  const isMoreActive = currentPage === 'users' || currentPage === 'settings'

  const handleNavigate = (page) => {
    setMoreOpen(false)
    onNavigate(page)
  }

  return (
    <div className="relative min-h-screen overflow-x-clip text-slate-900 dark:text-slate-100">
      <AppearanceBackground />

      {/* Desktop friendly colorful icon sidebar */}
      <aside
        aria-label="Primary"
        className="surface-card fixed inset-y-0 left-0 z-30 hidden w-[92px] flex-col border-r border-slate-200/80 dark:border-slate-800/80 md:flex"
      >
        <div className="flex h-[72px] items-center justify-center border-b border-slate-200/70 px-3 dark:border-slate-800/70">
          <img
            src="/icon.svg"
            alt={t.appName}
            className="h-11 w-11 rounded-2xl shadow-sm"
            referrerPolicy="no-referrer"
          />
        </div>

        {isAdmin && (
          <div className="px-3 pt-4">
            <button
              type="button"
              onClick={onNewInvoice}
              className="btn-accent flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-2 shadow-md transition-transform active:scale-95"
              title={t.newInvoice}
            >
              <Plus className="h-6 w-6 stroke-[2.6]" aria-hidden="true" />
              <span className="text-[11px] font-bold leading-tight">{t.navNewShort}</span>
            </button>
          </div>
        )}

        <nav className="flex-1 space-y-2 overflow-y-auto px-2.5 py-4">
          {desktopNav.map((item) => {
            const Icon = item.icon
            const active = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex min-h-[64px] w-full flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2 text-center transition-all active:scale-95 ${
                  active
                    ? 'accent-soft-bg shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/50 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl transition-transform ${
                    active ? 'btn-accent text-white shadow-xs' : item.badge
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate text-[11px] font-bold leading-tight">
                  {item.label}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-200/70 p-2.5 dark:border-slate-800/70">
          <button
            type="button"
            onClick={() => openStudio('music')}
            className={`flex min-h-[56px] w-full flex-col items-center justify-center gap-1 rounded-2xl transition-colors ${
              musicPlaying
                ? 'accent-soft-bg'
                : 'text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
            }`}
            title={t.openStudio}
          >
            <Music2 className="h-5 w-5" aria-hidden="true" />
            <span className="max-w-full truncate text-[11px] font-bold">{t.studioNavShort}</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="flex min-h-[56px] w-full flex-col items-center justify-center gap-1 rounded-2xl text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
            title={t.logout}
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-bold">{t.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main viewport */}
      <div className="flex min-h-screen flex-col md:pl-[92px]">
        {/* Clean compact top bar */}
        <header className="surface-card sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-slate-200/80 px-3 dark:border-slate-800/80 sm:px-4 md:h-[72px] md:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <img
              src="/icon.svg"
              alt={t.appName}
              className="h-9 w-9 shrink-0 rounded-xl shadow-xs md:hidden"
              referrerPolicy="no-referrer"
            />
            <h1 className="truncate text-base font-bold text-slate-900 dark:text-slate-100 sm:text-lg md:text-xl whitespace-nowrap">
              {title}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleCurrency}
              className="inline-flex min-h-[44px] items-center rounded-2xl border border-slate-200/90 bg-white/80 px-2.5 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-700 sm:min-h-[48px] sm:px-3 whitespace-nowrap shrink-0 tabular-nums"
              title={t.currencyDisplayLabel}
            >
              {displayCurrency === 'USD' ? '$' : '៛'}
              <span className="ml-1 hidden sm:inline">{displayCurrency}</span>
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex min-h-[44px] items-center rounded-2xl border border-slate-200/90 bg-white/80 px-2.5 text-sm font-bold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-700 sm:min-h-[48px] sm:px-3 whitespace-nowrap shrink-0"
              title={t.languageLabel}
            >
              {lang === 'km' ? 'ខ្មែរ' : 'EN'}
            </button>
            <button
              type="button"
              onClick={() => openStudio('music')}
              className={`hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border transition-colors sm:inline-flex sm:min-h-[48px] sm:min-w-[48px] shrink-0 ${
                musicPlaying
                  ? 'btn-accent border-transparent shadow-xs'
                  : 'border-slate-200/90 bg-white/80 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-700'
              }`}
              aria-label={t.openStudio}
              title={t.openStudio}
            >
              <Music2 className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl border border-slate-200/90 bg-white/80 text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-700 sm:min-h-[48px] sm:min-w-[48px] shrink-0"
              aria-label={darkMode ? t.lightMode : t.darkMode}
              title={darkMode ? t.lightMode : t.darkMode}
            >
              {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-indigo-600" />}
            </button>
            <div className="hidden lg:block">
              <PWAInstallButton compact />
            </div>
          </div>
        </header>

        {!isOnline && (
          <div className="flex items-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/80 dark:text-amber-200 md:px-6">
            <WifiOff className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t.offlineNotice}</span>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-5 pb-28 md:px-6 md:py-6 md:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile fixed bottom navigation: 4 items + 1 big "+" button for admins */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe surface-card fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] dark:border-slate-800/90 md:hidden"
      >
        <div className="mx-auto grid h-[70px] max-w-lg grid-cols-5 items-center px-1">
          {/* Home */}
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors ${
              currentPage === 'dashboard'
                ? 'accent-text'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                currentPage === 'dashboard'
                  ? 'accent-soft-bg'
                  : 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'
              }`}
            >
              <Home className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="max-w-full truncate text-[11px] font-bold">{t.navDashboard}</span>
          </button>

          {/* Invoices */}
          <button
            type="button"
            onClick={() => handleNavigate('invoices')}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors ${
              currentPage === 'invoices'
                ? 'accent-text'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                currentPage === 'invoices'
                  ? 'accent-soft-bg'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400'
              }`}
            >
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="max-w-full truncate text-[11px] font-bold">{t.navInvoices}</span>
          </button>

          {/* Big Center "+" Button (Admin creates invoice; Viewer goes to Settings) */}
          <div className="flex items-center justify-center">
            {isAdmin ? (
              <button
                type="button"
                onClick={onNewInvoice}
                aria-label={t.newInvoice}
                className="btn-accent -mt-7 flex h-[62px] w-[62px] items-center justify-center rounded-full border-4 border-white shadow-xl transition-transform active:scale-95 dark:border-slate-900"
              >
                <Plus className="h-8 w-8 stroke-[3]" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                aria-label={t.navSettings}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 ${
                  currentPage === 'settings' ? 'accent-text' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                  <Palette className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate text-[11px] font-bold">{t.navSettings}</span>
              </button>
            )}
          </div>

          {/* QR */}
          <button
            type="button"
            onClick={() => handleNavigate('qr-codes')}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors ${
              currentPage === 'qr-codes'
                ? 'accent-text'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                currentPage === 'qr-codes'
                  ? 'accent-soft-bg'
                  : 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400'
              }`}
            >
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="max-w-full truncate text-[11px] font-bold">{t.navQrCodes}</span>
          </button>

          {/* More */}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors ${
              isMoreActive || moreOpen
                ? 'accent-text'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                isMoreActive || moreOpen
                  ? 'accent-soft-bg'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="max-w-full truncate text-[11px] font-bold">{t.navMore}</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" Drawer Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-xs md:hidden"
          role="dialog"
          aria-modal="true"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="animate-slide-up pb-safe w-full max-w-lg rounded-t-3xl border-t border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-lg font-bold text-slate-900 dark:text-slate-100">
                  {user?.name}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {isAdmin ? t.adminRole : t.viewerRole}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                aria-label={t.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavigate('users')}
                  className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-amber-50 p-3 text-amber-800 transition-transform active:scale-95 dark:bg-amber-950/50 dark:text-amber-300"
                >
                  <Users className="h-7 w-7" aria-hidden="true" />
                  <span className="text-sm font-bold">{t.navUsers}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-rose-50 p-3 text-rose-800 transition-transform active:scale-95 dark:bg-rose-950/50 dark:text-rose-300"
              >
                <Palette className="h-7 w-7" aria-hidden="true" />
                <span className="text-sm font-bold">{t.navSettings}</span>
              </button>
              <button
                type="button"
                onClick={toggleLang}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-blue-50 p-3 text-blue-800 transition-transform active:scale-95 dark:bg-blue-950/50 dark:text-blue-300"
              >
                <Languages className="h-7 w-7" aria-hidden="true" />
                <span className="text-sm font-bold">{lang === 'km' ? 'ខ្មែរ / EN' : 'EN / ខ្មែរ'}</span>
              </button>
              <button
                type="button"
                onClick={toggleDarkMode}
                className="flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-indigo-50 p-3 text-indigo-800 transition-transform active:scale-95 dark:bg-indigo-950/50 dark:text-indigo-300"
              >
                {darkMode ? <Sun className="h-7 w-7" /> : <Moon className="h-7 w-7" />}
                <span className="text-sm font-bold">{darkMode ? t.lightMode : t.darkMode}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  openStudio('music')
                }}
                className={`col-span-2 flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl px-4 text-sm font-bold transition-transform active:scale-95 ${
                  musicPlaying
                    ? 'btn-accent shadow-sm'
                    : 'bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                }`}
              >
                <Music2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.studioTitle}</span>
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <PWAInstallButton />
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false)
                  logout()
                }}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 text-base font-bold text-white transition-colors hover:bg-red-700"
              >
                <LogOut className="h-5 w-5" aria-hidden="true" />
                <span>{t.logout}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      <BackgroundMusicBar />
    </div>
  )
}
