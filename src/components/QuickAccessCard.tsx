import {
  Bell,
  CheckSquare,
  ExternalLink,
  FileSpreadsheet,
  Inbox,
  Plus,
  Settings,
} from 'lucide-react';
import type { ActivePage, AppSettings } from '../types';

interface QuickAccessCardProps {
  settings: AppSettings;
  onNavigate: (page: ActivePage) => void;
  onAddTask: () => void;
  onOpenAppUrl: (appKey: 'sbi' | 'receiving') => void;
}

export function QuickAccessCard({
  settings,
  onNavigate,
  onAddTask,
  onOpenAppUrl,
}: QuickAccessCardProps) {
  const safeName = (settings.userName.trim() || 'Felix').toUpperCase();

  return (
    <section
      aria-label="Quick Access Menu"
      className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-xs font-bold tracking-[0.14em] text-slate-600 dark:text-slate-300">
          {safeName}&apos;S QUICK ACCESS
        </h3>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onOpenAppUrl('sbi')}
          className="flex items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 text-left transition-colors hover:border-sky-400 hover:bg-sky-50/70 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-sky-700 dark:hover:bg-sky-950/30 cursor-pointer"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <FileSpreadsheet className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
              SBI Invoice &amp; Tax Desk
            </span>
          </span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onOpenAppUrl('receiving')}
          className="flex items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 text-left transition-colors hover:border-sky-400 hover:bg-sky-50/70 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-sky-700 dark:hover:bg-sky-950/30 cursor-pointer"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <Inbox className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">
              Receiving Invoice &amp; Distribution
            </span>
          </span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:bg-slate-800/70 cursor-pointer"
        >
          <CheckSquare className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            All Tasks
          </span>
        </button>

        <button
          type="button"
          onClick={onAddTask}
          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:bg-slate-800/70 cursor-pointer"
        >
          <Plus className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Add Task
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reminders')}
          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:bg-slate-800/70 cursor-pointer"
        >
          <Bell className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Reminders
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:bg-slate-800/70 cursor-pointer"
        >
          <Settings className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Settings
          </span>
        </button>
      </div>
    </section>
  );
}
