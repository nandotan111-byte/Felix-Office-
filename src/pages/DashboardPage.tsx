import type {
  ActivePage,
  AppSettings,
  AttentionCategoryItem,
  Reminder,
  SbiIntegrationData,
  Task,
} from '../types';
import { getSmartGreetingMessage, getTimeBasedGreeting } from '../utils/greetingUtils';
import { ClockSummaryCard } from '../components/ClockSummaryCard';
import { TodoListCard } from '../components/TodoListCard';
import { DailyProgressCard } from '../components/DailyProgressCard';
import { AttentionPanel } from '../components/AttentionPanel';
import { QuickAccessCard } from '../components/QuickAccessCard';
import { SbiOverviewCard } from '../components/SbiOverviewCard';
import { RemindersWidget } from '../components/RemindersWidget';

interface DashboardPageProps {
  settings: AppSettings;
  now: Date;
  tasks: Task[];
  reminders: Reminder[];
  sbiData: SbiIntegrationData;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasksCount: number;
  onNavigate: (page: ActivePage) => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onToggleTask: (task: Task) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onAddReminder: () => void;
  onDismissReminder: (id: string) => Promise<void>;
  onSelectAttention: (category: AttentionCategoryItem) => void;
  onOpenSbiApp: (appKey: 'sbi' | 'receiving') => void;
}

export function DashboardPage({
  settings,
  now,
  tasks,
  reminders,
  sbiData,
  totalTasks,
  completedTasks,
  pendingTasks,
  overdueTasksCount,
  onNavigate,
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
  onAddReminder,
  onDismissReminder,
  onSelectAttention,
  onOpenSbiApp,
}: DashboardPageProps) {
  const safeName = settings.userName.trim() || 'Felix';
  const timeGreeting = getTimeBasedGreeting(safeName, now);
  const smartMessage = getSmartGreetingMessage({
    name: safeName,
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks: overdueTasksCount,
    date: now,
  });

  return (
    <div className="space-y-6">
      {/* Main Greeting Header */}
      <header className="rounded-xl border border-slate-200/90 bg-white/88 px-6 py-5 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/86">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl text-balance">
              {timeGreeting.greetingText} 👋
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
              {settings.greetingSubtitle || 'Welcome back to your office dashboard.'}
            </p>
          </div>
          <p className="text-sm font-medium text-sky-700 dark:text-sky-300">
            {smartMessage}
          </p>
        </div>
      </header>

      {/* Clock & Daily Metrics Strip */}
      <ClockSummaryCard
        now={now}
        clockFormat={settings.clockFormat}
        totalTasks={totalTasks}
        completedTasks={completedTasks}
        pendingTasks={pendingTasks}
        overdueTasks={overdueTasksCount}
      />

      {/* Primary Corporate Grid optimized for 1920x1080 */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left/Center Column (7 cols): Tasks + Quick Access */}
        <div className="space-y-6 xl:col-span-7">
          <TodoListCard
            userName={safeName}
            tasks={tasks}
            now={now}
            compact
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
            onViewAllTasks={() => onNavigate('tasks')}
          />

          <QuickAccessCard
            settings={settings}
            onNavigate={onNavigate}
            onAddTask={onAddTask}
            onOpenAppUrl={onOpenSbiApp}
          />
        </div>

        {/* Right Column (5 cols): Progress, Attention, SBI Overview, Reminders */}
        <div className="space-y-6 xl:col-span-5">
          <DailyProgressCard
            userName={safeName}
            totalTasks={totalTasks}
            completedTasks={completedTasks}
          />

          <AttentionPanel
            userName={safeName}
            overdueCount={overdueTasksCount}
            sbiData={sbiData}
            onSelectCategory={onSelectAttention}
          />

          <SbiOverviewCard
            userName={safeName}
            sbiData={sbiData}
            tasksTodayCount={totalTasks}
            overdueTasksCount={overdueTasksCount}
            sbiUrlConfigured={Boolean(settings.sbiInvoiceTaxUrl)}
            receivingUrlConfigured={Boolean(settings.receivingInvoiceUrl)}
            onOpenSbiApp={onOpenSbiApp}
          />

          <RemindersWidget
            reminders={reminders}
            onAddReminder={onAddReminder}
            onViewAllReminders={() => onNavigate('reminders')}
            onDismissReminder={onDismissReminder}
          />
        </div>
      </div>
    </div>
  );
}
