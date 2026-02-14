import type { PropsWithChildren } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';

import logo from '../../assets/logo.svg';
import { useDashboard } from '../../context/dashboard-context';
import { cn } from '../../lib/cn';
import { useInstallPrompt } from '../../hooks/use-install-prompt';
import { useNetworkStatus } from '../../hooks/use-network-status';
import { useRelativeTime } from '../../hooks/use-relative-time';
import { useTheme } from '../../hooks/use-theme';
import { MotionButton } from '../ui/motion-button';
import { SplashScreen } from './splash-screen';

interface NavItem {
  to: string;
  label: string;
  icon: JSX.Element;
}

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Overview',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 13h7V3H3v10Zm0 8h7v-6H3v6Zm11 0h7V11h-7v10Zm0-12h7V3h-7v6Z" />
      </svg>
    ),
  },
  {
    to: '/devices',
    label: 'Devices',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="4" width="16" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </svg>
    ),
  },
  {
    to: '/rules',
    label: 'Rules',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 7h8M4 17h16M16 7h4M4 12h16" />
      </svg>
    ),
  },
  {
    to: '/logs',
    label: 'Logs',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 3h10l4 4v14H3V3h4Zm3 0v5h5" />
      </svg>
    ),
  },
];

const desktopLinkClass = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition',
    isActive
      ? 'bg-accent text-white shadow-sm'
      : 'text-muted hover:bg-accentSoft/70 hover:text-ink',
  );

const mobileLinkClass = ({ isActive }: { isActive: boolean }): string =>
  cn(
    'flex min-h-[3.5rem] w-full flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold leading-none transition',
    isActive
      ? 'bg-accent text-white shadow-sm'
      : 'text-muted hover:bg-accentSoft/70 hover:text-ink',
  );

export const AppLayout = ({ children }: PropsWithChildren): JSX.Element => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { wsConnected, usingCachedData, lastSyncedAt } = useDashboard();
  const { isOnline } = useNetworkStatus();
  const { isInstallable, promptInstall, dismissInstall } = useInstallPrompt();
  const { isDark, toggleTheme } = useTheme();
  const lastSynced = useRelativeTime(lastSyncedAt);

  const showStaleBanner = !isOnline || usingCachedData;

  return (
    <div className="min-h-screen bg-base text-ink">
      <SplashScreen />

      <div className="flex min-h-screen">
        <aside className="hidden w-72 border-r border-slate-200/70 bg-surface/75 px-4 py-5 backdrop-blur md:flex md:flex-col dark:border-slate-700/60">
          <img src={logo} alt="Garden Bot" className="mb-6 h-10 w-auto" />
          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <NavLink end={item.to === '/'} key={item.to} to={item.to} className={desktopLinkClass}>
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="mt-auto rounded-xl border border-slate-200/70 bg-surfaceAlt/70 p-3 text-xs text-muted dark:border-slate-700/70">
            <p className="font-semibold text-ink">Realtime status</p>
            <p>{wsConnected ? 'WebSocket connected' : 'WebSocket reconnecting'}</p>
            <p>{isOnline ? 'Network online' : 'Network offline'}</p>
          </div>
        </aside>

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-surface/80 px-4 py-3 backdrop-blur md:px-6 dark:border-slate-700/60">
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <MotionButton variant="secondary" className="md:hidden" onClick={() => setMobileOpen(true)}>
                Menu
              </MotionButton>

              <div className="inline-flex items-center rounded-full border border-slate-300/80 px-2.5 py-1 text-xs font-medium text-muted md:hidden dark:border-slate-700">
                <span
                  className={cn(
                    'mr-2 inline-block h-2 w-2 rounded-full',
                    isOnline ? 'bg-success' : 'bg-danger',
                  )}
                />
                {isOnline ? 'Online' : 'Offline'} · {wsConnected ? 'Live' : 'Syncing'}
              </div>

              <div className="hidden items-center rounded-full border border-slate-300/80 px-2.5 py-1 text-xs font-medium text-muted md:inline-flex dark:border-slate-700">
                <span
                  className={cn(
                    'mr-2 inline-block h-2 w-2 rounded-full',
                    isOnline ? 'bg-success' : 'bg-danger',
                  )}
                />
                {isOnline ? 'Online' : 'Offline'}
              </div>

              <div className="hidden items-center rounded-full border border-slate-300/80 px-2.5 py-1 text-xs font-medium text-muted md:inline-flex dark:border-slate-700">
                <span
                  className={cn(
                    'mr-2 inline-block h-2 w-2 rounded-full',
                    wsConnected ? 'bg-success' : 'bg-warning',
                  )}
                />
                {wsConnected ? 'Live' : 'Reconnecting'}
              </div>

              <div className="ml-auto hidden items-center gap-2 md:flex">
                <MotionButton variant="secondary" onClick={toggleTheme}>
                  {isDark ? 'Light' : 'Dark'}
                </MotionButton>

                {isInstallable ? (
                  <motion.div
                    initial={{ opacity: 0.8, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-1"
                  >
                    <MotionButton onClick={() => void promptInstall()}>
                      Install App
                    </MotionButton>
                    <MotionButton variant="ghost" className="px-2" onClick={dismissInstall}>
                      Dismiss
                    </MotionButton>
                  </motion.div>
                ) : null}

                <div className="hidden h-9 w-9 place-items-center rounded-full border border-slate-300/80 bg-surfaceAlt text-xs font-semibold md:grid dark:border-slate-700">
                  PI
                </div>
              </div>
            </div>
          </header>

          <AnimatePresence>
            {showStaleBanner ? (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="border-b border-warning/30 bg-warning/10 px-4 py-2 text-sm text-warning md:px-6"
              >
                {!isOnline
                  ? `Offline mode. Showing cached data from ${lastSynced}.`
                  : `Serving cached API data. Last synced ${lastSynced}.`}
              </motion.div>
            ) : null}
          </AnimatePresence>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-28 md:px-6 md:pb-6">{children}</main>

          <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/70 bg-surface/90 px-2 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] pt-2 backdrop-blur md:hidden dark:border-slate-700/70">
            <div className="mx-auto grid max-w-md grid-cols-4 gap-1.5">
              {navItems.map((item) => (
                <NavLink end={item.to === '/'} key={item.to} to={item.to} className={mobileLinkClass}>
                  <span className="grid h-5 w-5 place-items-center">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </nav>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-slate-950/45 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: -24, opacity: 0.9 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -24, opacity: 0.9 }}
              transition={{ duration: 0.2 }}
              className="h-full w-[min(18rem,86vw)] border-r border-slate-200/70 bg-surface p-4 dark:border-slate-700"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <img src={logo} alt="Garden Bot" className="h-10 w-auto" />
                <MotionButton variant="ghost" className="px-3 py-1.5 text-xs" onClick={() => setMobileOpen(false)}>
                  Close
                </MotionButton>
              </div>
              <nav className="space-y-1.5">
                {navItems.map((item) => (
                  <NavLink
                    end={item.to === '/'}
                    key={item.to}
                    to={item.to}
                    className={desktopLinkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.icon}
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-4 border-t border-slate-200/70 pt-4 md:hidden dark:border-slate-700/70">
                <div className="space-y-2">
                  <MotionButton variant="secondary" className="w-full" onClick={toggleTheme}>
                    {isDark ? 'Switch To Light Theme' : 'Switch To Dark Theme'}
                  </MotionButton>

                  {isInstallable ? (
                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <MotionButton className="w-full" onClick={() => void promptInstall()}>
                        Install App
                      </MotionButton>
                      <MotionButton variant="ghost" className="px-3" onClick={dismissInstall}>
                        Dismiss
                      </MotionButton>
                    </div>
                  ) : null}
                </div>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
