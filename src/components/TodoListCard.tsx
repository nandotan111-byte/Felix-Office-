import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Square,
  Trash2,
} from 'lucide-react';
import type { Priority, Task } from '../types';
import { formatDeadlineDisplay, isTaskOverdue } from '../utils/dateTimeUtils';

interface TodoListCardProps {
  userName: string;
  tasks: Task[];
  now: Date;
  compact?: boolean;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (task: Task) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onViewAllTasks?: () => void;
}

type TaskFilter = 'all' | 'pending' | 'completed' | 'overdue';

const PRIORITY_META: Record<Priority, { label: string; dot: string; text: string }> = {
  high: {
    label: '🔴 High',
    dot: 'text-red-600 dark:text-red-400',
    text: 'text-red-700 dark:text-red-300',
  },
  medium: {
    label: '🟡 Medium',
    dot: 'text-amber-600 dark:text-amber-400',
    text: 'text-amber-700 dark:text-amber-300',
  },
  low: {
    label: '🟢 Low',
    dot: 'text-emerald-600 dark:text-emerald-400',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
};

export function TodoListCard({
  userName,
  tasks,
  now,
  compact = false,
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
  onViewAllTasks,
}: TodoListCardProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const safeName = userName.trim() || 'Felix';

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const overdue = isTaskOverdue(task, now);
      if (filter === 'pending' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      if (filter === 'overdue' && !overdue) return false;

      if (q) {
        const hay = `${task.title} ${task.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filter, searchQuery, now]);

  const visibleTasks = compact ? filteredTasks.slice(0, 7) : filteredTasks;

  return (
    <section
      aria-label="Felix Todo List"
      className="flex flex-col rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            {safeName}&apos;s Tasks
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Manage daily priorities, deadlines, and notes
          </p>
        </div>

        <button
          type="button"
          onClick={onAddTask}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-500 cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Filter Tabs + Search */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
          {(['all', 'pending', 'completed', 'overdue'] as TaskFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Task List */}
      <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800/80">
        {visibleTasks.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {tasks.length === 0
                ? 'No tasks added yet.'
                : 'No tasks match your current filter.'}
            </p>
            <button
              type="button"
              onClick={onAddTask}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Task</span>
            </button>
          </div>
        ) : (
          visibleTasks.map((task) => {
            const overdue = isTaskOverdue(task, now);
            const priorityMeta = PRIORITY_META[task.priority];
            return (
              <div
                key={task.id}
                className="group flex items-start justify-between gap-4 py-3.5 transition-colors"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <button
                    type="button"
                    onClick={() => void onToggleTask(task)}
                    aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}
                    className="mt-0.5 shrink-0 text-slate-400 transition-colors hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckSquare className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-medium ${
                          task.completed
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </span>

                      {overdue && (
                        <span className="font-mono-tabular text-xs font-bold text-red-600 dark:text-red-400">
                          🔴 OVERDUE
                        </span>
                      )}
                    </div>

                    {task.notes && (
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {task.notes}
                      </p>
                    )}

                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className={`font-medium ${priorityMeta.text}`}>
                        {priorityMeta.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {formatDeadlineDisplay(task.deadline)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 opacity-85 transition-opacity group-hover:opacity-100">
                  {task.completed && (
                    <button
                      type="button"
                      onClick={() => void onToggleTask(task)}
                      title="Reopen task"
                      className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-sky-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-sky-400 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    title="Edit task"
                    className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDeleteTask(task.id)}
                    title="Delete task"
                    className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/60 dark:hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {compact && filteredTasks.length > 7 && onViewAllTasks && (
        <div className="mt-3 border-t border-slate-200/80 pt-3 text-right dark:border-slate-800/80">
          <button
            type="button"
            onClick={onViewAllTasks}
            className="text-xs font-semibold text-sky-600 transition-colors hover:text-sky-500 dark:text-sky-400 cursor-pointer"
          >
            View all {filteredTasks.length} tasks →
          </button>
        </div>
      )}
    </section>
  );
}
