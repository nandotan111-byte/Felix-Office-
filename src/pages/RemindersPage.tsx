import { Bell, BellRing, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Priority, Reminder } from '../types';

interface RemindersPageProps {
  userName: string;
  reminders: Reminder[];
  notificationsEnabled: boolean;
  onAddReminder: () => void;
  onEditReminder: (reminder: Reminder) => void;
  onToggleDismissed: (reminder: Reminder) => Promise<void>;
  onDeleteReminder: (id: string) => Promise<void>;
  onTestNotification: () => Promise<void>;
}

const PRIORITY_LABELS: Record<Priority, string> = {
  high: '🔴 High',
  medium: '🟡 Medium',
  low: '🟢 Low',
};

export function RemindersPage({
  userName,
  reminders,
  notificationsEnabled,
  onAddReminder,
  onEditReminder,
  onToggleDismissed,
  onDeleteReminder,
  onTestNotification,
}: RemindersPageProps) {
  const safeName = userName.trim() || 'Felix';

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white/88 px-6 py-5 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/86">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Reminders &amp; Windows Alerts
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Schedule office reminders for {safeName}. Windows desktop notifications trigger automatically at the scheduled time.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void onTestNotification()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <BellRing className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            <span>Test Notification</span>
          </button>

          <button
            type="button"
            onClick={onAddReminder}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Reminder</span>
          </button>
        </div>
      </header>

      {!notificationsEnabled && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/90 px-5 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
          Desktop notifications are currently disabled in Settings. Enable them in Settings to receive Windows popup alerts.
        </div>
      )}

      <section className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88">
        {reminders.length === 0 ? (
          <div className="py-12 text-center">
            <Bell className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
              No reminders configured yet.
            </p>
            <button
              type="button"
              onClick={onAddReminder}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create First Reminder</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`text-sm font-semibold ${
                        rem.dismissed
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {rem.title}
                    </span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {PRIORITY_LABELS[rem.priority]}
                    </span>
                    {rem.triggered && !rem.dismissed && (
                      <span className="font-mono-tabular text-xs font-semibold text-sky-600 dark:text-sky-400">
                        Triggered
                      </span>
                    )}
                  </div>

                  <p className="mt-1 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                    {rem.date} · {rem.time}
                    {rem.notes ? ` — ${rem.notes}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void onToggleDismissed(rem)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{rem.dismissed ? 'Restore' : 'Dismiss'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditReminder(rem)}
                    className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                    title="Edit reminder"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteReminder(rem.id)}
                    className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/60 dark:hover:text-red-400 cursor-pointer"
                    title="Delete reminder"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
