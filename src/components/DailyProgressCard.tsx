import { CheckCircle2 } from 'lucide-react';

interface DailyProgressCardProps {
  userName: string;
  totalTasks: number;
  completedTasks: number;
}

export function DailyProgressCard({
  userName,
  totalTasks,
  completedTasks,
}: DailyProgressCardProps) {
  const safeName = userName.trim() || 'Felix';
  const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const allCompleted = totalTasks > 0 && completedTasks === totalTasks;

  return (
    <section
      aria-label="Daily Progress"
      className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            {safeName}&apos;s Daily Progress
          </h3>
          <p className="mt-0.5 font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
            {completedTasks} / {totalTasks} Tasks Completed
          </p>
        </div>
        <span className="font-mono-tabular text-2xl font-bold text-sky-600 dark:text-sky-400">
          {percentage}%
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            allCompleted ? 'bg-emerald-500' : 'bg-sky-600 dark:bg-sky-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {allCompleted ? (
        <div className="mt-4 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50/90 px-4 py-3 dark:border-emerald-900/70 dark:bg-emerald-950/50">
          <span className="text-lg leading-none" aria-hidden="true">
            🎉
          </span>
          <div>
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
              Great job, {safeName}!
            </p>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              All tasks completed for today.
            </p>
          </div>
        </div>
      ) : totalTasks === 0 ? (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Add tasks to track your daily completion rate.
        </p>
      ) : (
        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <CheckCircle2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          <span>
            {totalTasks - completedTasks} remaining to reach 100% today
          </span>
        </div>
      )}
    </section>
  );
}
