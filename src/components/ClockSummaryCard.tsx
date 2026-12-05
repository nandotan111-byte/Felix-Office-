import { formatClockTime, formatFullDate } from '../utils/dateTimeUtils';

interface ClockSummaryCardProps {
  now: Date;
  clockFormat: '24h' | '12h';
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
}

export function ClockSummaryCard({
  now,
  clockFormat,
  totalTasks,
  completedTasks,
  pendingTasks,
  overdueTasks,
}: ClockSummaryCardProps) {
  const timeString = formatClockTime(now, clockFormat);
  const dateString = formatFullDate(now);

  return (
    <section
      aria-label="Today Summary and Real-Time Clock"
      className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-display text-xs font-semibold tracking-[0.14em] text-sky-600 dark:text-sky-400">
            TODAY
          </p>
          <div className="mt-1 font-mono-tabular text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {timeString}
          </div>
          <p className="mt-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">
            {dateString} · {pendingTasks} {pendingTasks === 1 ? 'Task' : 'Tasks'} Remaining
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-4 sm:grid-cols-4 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0 dark:border-slate-800/80">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tasks Today</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
              {totalTasks}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {completedTasks}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending</p>
            <p className="mt-1 font-mono-tabular text-2xl font-bold text-amber-600 dark:text-amber-400">
              {pendingTasks}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Overdue</p>
            <p
              className={`mt-1 font-mono-tabular text-2xl font-bold ${
                overdueTasks > 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {overdueTasks}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
