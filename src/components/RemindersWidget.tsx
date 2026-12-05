import { Bell, Plus } from 'lucide-react';
import type { Reminder } from '../types';

interface RemindersWidgetProps {
  reminders: Reminder[];
  onAddReminder: () => void;
  onViewAllReminders: () => void;
  onDismissReminder: (id: string) => Promise<void>;
}

export function RemindersWidget({
  reminders,
  onAddReminder,
  onViewAllReminders,
  onDismissReminder,
}: RemindersWidgetProps) {
  const activeReminders = reminders.filter((r) => !r.dismissed).slice(0, 4);

  return (
    <section
      aria-label="Upcoming Reminders"
      className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            Reminders
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddReminder}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={onViewAllReminders}
            className="text-xs font-medium text-sky-600 transition-colors hover:text-sky-500 dark:text-sky-400 cursor-pointer"
          >
            Manage
          </button>
        </div>
      </div>

      <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800/80">
        {activeReminders.length === 0 ? (
          <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
            No active reminders scheduled.
          </p>
        ) : (
          activeReminders.map((rem) => (
            <div key={rem.id} className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {rem.title}
                </p>
                <p className="mt-0.5 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                  {rem.date} · {rem.time}
                  {rem.triggered ? ' · Notified' : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void onDismissReminder(rem.id)}
                className="shrink-0 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
