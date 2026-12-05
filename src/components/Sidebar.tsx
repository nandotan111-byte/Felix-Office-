import { useState } from 'react';
import {
  Bell,
  CheckSquare,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Moon,
  Play,
  Settings,
  Sun,
} from 'lucide-react';
import type { ActivePage, AppSettings } from '../types';

interface SidebarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  settings: AppSettings;
  pendingTaskCount: number;
  activeReminderCount: number;
  onToggleOfficeMode: () => void;
  onToggleTheme: () => void;
  onReplayStartupGreeting: () => void;
}

export function Sidebar({
  activePage,
  onNavigate,
  settings,
  pendingTaskCount,
  activeReminderCount,
  onToggleOfficeMode,
  onToggleTheme,
  onReplayStartupGreeting,
}: SidebarProps) {
  const [logoError, setLogoError] = useState(false);

  const navItems: Array<{
    id: ActivePage;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'All Tasks', icon: CheckSquare, count: pendingTaskCount },
    { id: 'reminders', label: 'Reminders', icon: Bell, count: activeReminderCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="flex w-64 shrink-0 flex-col justify-between border-r border-slate-200/85 bg-white/90 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/90">
      <div>
        {/* Brand Header with Samudera Berlian Intan Logo */}
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-5 py-5 dark:border-slate-800/80">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1 dark:border-slate-700">
            {!logoError ? (
              <img
                src="./assets/aistudio/images__1__21962f59.jpeg"
                alt="Samudera Berlian Intan"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="font-display text-xs font-bold text-sky-700">SBI</span>
            )}
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50">
              FELIX OFFICE
            </h2>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              Samudera Berlian Intan
            </p>
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="space-y-1 p-3" aria-label="Primary Sidebar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono-tabular text-xs font-semibold ${
                      active ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Workspace Controls */}
      <div className="space-y-2 border-t border-slate-200/80 p-3 dark:border-slate-800/80">
        <button
          type="button"
          onClick={onToggleOfficeMode}
          className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
        >
          {settings.officeDisplayMode ? (
            <>
              <Minimize2 className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>Exit Office Mode</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>Enter Office Mode</span>
            </>
          )}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            title="Switch Light / Dark Mode"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-600" />
                <span>Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onReplayStartupGreeting}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            title="Preview Startup Greeting"
          >
            <Play className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>Greeting</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
