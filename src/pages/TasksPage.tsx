import type { Task } from '../types';
import { TodoListCard } from '../components/TodoListCard';
import { DailyProgressCard } from '../components/DailyProgressCard';

interface TasksPageProps {
  userName: string;
  tasks: Task[];
  now: Date;
  totalTasks: number;
  completedTasks: number;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (task: Task) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

export function TasksPage({
  userName,
  tasks,
  now,
  totalTasks,
  completedTasks,
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
}: TasksPageProps) {
  return (
    <div className="space-y-6">
      <header className="rounded-xl border border-slate-200/90 bg-white/88 px-6 py-5 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/86">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          All Tasks
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Complete task workspace for {userName.trim() || 'Felix'} with deadline tracking and priority sorting.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <TodoListCard
            userName={userName}
            tasks={tasks}
            now={now}
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
          />
        </div>
        <div className="xl:col-span-4">
          <DailyProgressCard
            userName={userName}
            totalTasks={totalTasks}
            completedTasks={completedTasks}
          />
        </div>
      </div>
    </div>
  );
}
