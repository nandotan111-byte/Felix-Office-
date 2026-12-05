import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, ExternalLink, Maximize2, Minimize2, X } from 'lucide-react';
import type {
  ActivePage,
  AppSettings,
  AttentionCategoryItem,
  CreateReminderInput,
  CreateTaskInput,
  Reminder,
  SbiIntegrationData,
  Task,
} from './types';
import { storageService } from './services/storageService';
import { sbiIntegrationService } from './services/sbiIntegrationService';
import { notificationService } from './services/notificationService';
import { getReminderDateTime, isTaskOverdue } from './utils/dateTimeUtils';
import { StartupScreen } from './components/StartupScreen';
import { Sidebar } from './components/Sidebar';
import { TaskModal } from './components/TaskModal';
import { ReminderModal } from './components/ReminderModal';
import { AttentionDetailModal } from './components/AttentionDetailModal';
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/TasksPage';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';

interface InAppBanner {
  id: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const DEFAULT_CLIENT_SETTINGS: AppSettings = {
  userName: 'Felix',
  greetingSubtitle: 'Welcome back to your office dashboard.',
  theme: 'dark',
  clockFormat: '24h',
  showGreetingOnStartup: true,
  skipGreetingAnimation: false,
  launchAtStartup: true,
  officeDisplayMode: false,
  notificationsEnabled: true,
  backgroundStyle: 'demon-slayer',
  backgroundOpacity: 0.3,
  sbiInvoiceTaxUrl: '',
  receivingInvoiceUrl: '',
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_CLIENT_SETTINGS);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [sbiData, setSbiData] = useState<SbiIntegrationData | null>(null);

  const [showStartup, setShowStartup] = useState(false);
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [now, setNow] = useState<Date>(() => new Date());

  // Modals & Banners
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [selectedAttention, setSelectedAttention] = useState<AttentionCategoryItem | null>(null);
  const [banners, setBanners] = useState<InAppBanner[]>([]);

  const triggeredIdsRef = useRef<Set<string>>(new Set());

  const pushBanner = useCallback((banner: Omit<InAppBanner, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setBanners((prev) => [...prev.slice(-2), { ...banner, id }]);
    window.setTimeout(() => {
      setBanners((prev) => prev.filter((b) => b.id !== id));
    }, 8000);
  }, []);

  // Load initial state from SQLite (Electron IPC or Express /api/*)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [loadedSettings, loadedTasks, loadedReminders] = await Promise.all([
          storageService.getSettings(),
          storageService.getTasks(),
          storageService.getReminders(),
        ]);
        const loadedSbi = await sbiIntegrationService.fetchIntegrationSummary({
          sbiInvoiceTaxUrl: loadedSettings.sbiInvoiceTaxUrl,
          receivingInvoiceUrl: loadedSettings.receivingInvoiceUrl,
        });

        if (!active) return;
        setSettings(loadedSettings);
        setTasks(loadedTasks);
        setReminders(loadedReminders);
        setSbiData(loadedSbi);

        if (loadedSettings.showGreetingOnStartup) {
          setShowStartup(true);
        }
      } catch (err) {
        if (active) {
          setLoadError((err as Error).message || 'Failed to load office dashboard data.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Real-time 1-second clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Reminder scheduler checking every 5 seconds
  useEffect(() => {
    if (loading) return;

    const checkReminders = async () => {
      const current = new Date();
      for (const rem of reminders) {
        if (rem.dismissed || rem.triggered || triggeredIdsRef.current.has(rem.id)) {
          continue;
        }
        const due = getReminderDateTime(rem.date, rem.time);
        if (!due) continue;

        if (current.getTime() >= due.getTime()) {
          triggeredIdsRef.current.add(rem.id);

          const safeName = settings.userName.trim() || 'Felix';
          const title = `🔔 ${safeName}, reminder`;
          const body = `"${rem.title}"${rem.notes ? ` — ${rem.notes}` : ''}`;

          if (settings.notificationsEnabled) {
            await notificationService.sendDesktopNotification({ title, body });
          }

          pushBanner({
            title,
            message: body,
            actionLabel: 'View Reminders',
            onAction: () => setActivePage('reminders'),
          });

          try {
            const updated = await storageService.updateReminder(rem.id, { triggered: true });
            if (updated) {
              setReminders((prev) => prev.map((r) => (r.id === rem.id ? updated : r)));
            }
          } catch {
            // keep local triggered state
          }
        }
      }
    };

    void checkReminders();
    const interval = window.setInterval(() => {
      void checkReminders();
    }, 5000);
    return () => window.clearInterval(interval);
  }, [loading, reminders, settings.notificationsEnabled, settings.userName, pushBanner]);

  // Task metrics
  const { totalTasks, completedTasks, pendingTasks, overdueTasksList } = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdueList = tasks.filter((t) => isTaskOverdue(t, now));
    return {
      totalTasks: total,
      completedTasks: completed,
      pendingTasks: pending,
      overdueTasksList: overdueList,
    };
  }, [tasks, now]);

  const activeReminderCount = useMemo(
    () => reminders.filter((r) => !r.dismissed).length,
    [reminders]
  );

  // Handlers
  const handleUpdateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    const updated = await storageService.updateSettings(partial);
    setSettings(updated);
    if (typeof partial.launchAtStartup === 'boolean') {
      await storageService.setWindowsStartup(partial.launchAtStartup);
    }
  }, []);

  const handleToggleOfficeMode = useCallback(async () => {
    const next = !settings.officeDisplayMode;
    await storageService.setFullscreen(next);
    const updated = await storageService.updateSettings({ officeDisplayMode: next });
    setSettings(updated);
  }, [settings.officeDisplayMode]);

  const handleToggleTheme = useCallback(async () => {
    const nextTheme = settings.theme === 'dark' ? 'light' : 'dark';
    await handleUpdateSettings({ theme: nextTheme });
  }, [settings.theme, handleUpdateSettings]);

  const handleSaveTask = useCallback(async (input: CreateTaskInput, editingId?: string) => {
    if (editingId) {
      const updated = await storageService.updateTask(editingId, input);
      if (updated) {
        setTasks((prev) => prev.map((t) => (t.id === editingId ? updated : t)));
      }
    } else {
      const created = await storageService.createTask(input);
      setTasks((prev) => [created, ...prev]);
    }
  }, []);

  const handleToggleTask = useCallback(async (task: Task) => {
    const updated = await storageService.updateTask(task.id, {
      completed: !task.completed,
    });
    if (updated) {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    }
  }, []);

  const handleDeleteTask = useCallback(async (id: string) => {
    const ok = await storageService.deleteTask(id);
    if (ok) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  }, []);

  const handleSaveReminder = useCallback(
    async (input: CreateReminderInput, editingId?: string) => {
      if (editingId) {
        const updated = await storageService.updateReminder(editingId, {
          ...input,
          triggered: false,
          dismissed: false,
        });
        if (updated) {
          triggeredIdsRef.current.delete(editingId);
          setReminders((prev) => prev.map((r) => (r.id === editingId ? updated : r)));
        }
      } else {
        const created = await storageService.createReminder(input);
        setReminders((prev) => [...prev, created]);
      }
    },
    []
  );

  const handleDismissReminder = useCallback(async (id: string) => {
    const updated = await storageService.updateReminder(id, { dismissed: true });
    if (updated) {
      setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
    }
  }, []);

  const handleToggleReminderDismissed = useCallback(async (rem: Reminder) => {
    const updated = await storageService.updateReminder(rem.id, {
      dismissed: !rem.dismissed,
    });
    if (updated) {
      setReminders((prev) => prev.map((r) => (r.id === rem.id ? updated : r)));
    }
  }, []);

  const handleDeleteReminder = useCallback(async (id: string) => {
    const ok = await storageService.deleteReminder(id);
    if (ok) {
      setReminders((prev) => prev.filter((r) => r.id !== id));
    }
  }, []);

  const handleTestNotification = useCallback(async () => {
    const safeName = settings.userName.trim() || 'Felix';
    const title = `🔔 ${safeName}, reminder`;
    const body = '"Follow up invoice ABC."';
    await notificationService.sendDesktopNotification({ title, body });
    pushBanner({ title, message: body });
  }, [settings.userName, pushBanner]);

  const handleOpenSbiApp = useCallback(
    async (appKey: 'sbi' | 'receiving') => {
      const targetUrl =
        appKey === 'sbi' ? settings.sbiInvoiceTaxUrl : settings.receivingInvoiceUrl;
      const appLabel =
        appKey === 'sbi'
          ? 'SBI Invoice & Tax Desk'
          : 'Receiving Invoice & Distribution System';

      if (!targetUrl.trim()) {
        pushBanner({
          title: `${appLabel} URL not configured`,
          message: `Set the real URL for ${appLabel} in Settings before launching.`,
          actionLabel: 'Open Settings',
          onAction: () => setActivePage('settings'),
        });
        return;
      }

      const result = await storageService.openExternalApplication(targetUrl);
      if (!result.ok) {
        pushBanner({
          title: `Could not open ${appLabel}`,
          message: result.error || 'Invalid URL configured.',
          actionLabel: 'Check Settings',
          onAction: () => setActivePage('settings'),
        });
      }
    },
    [settings.sbiInvoiceTaxUrl, settings.receivingInvoiceUrl, pushBanner]
  );

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">
        <div className="text-center">
          <p className="font-display text-sm font-semibold tracking-[0.18em] text-sky-400">
            FELIX OFFICE ASSISTANT
          </p>
          <p className="mt-2 text-sm text-slate-400">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
        <div className="max-w-md rounded-xl border border-red-900/70 bg-slate-900 p-6">
          <h1 className="font-display text-lg font-semibold text-red-400">
            Workspace Initialization Error
          </h1>
          <p className="mt-2 text-sm text-slate-300">{loadError}</p>
        </div>
      </div>
    );
  }

  const fallbackSbiData: SbiIntegrationData = sbiData ?? {
    isDemoData: true,
    sourceLabel: 'DEMO DATA',
    lastSyncedAt: now.toISOString(),
    pendingInvoices: [],
    pendingTaxDocuments: [],
    assignedInvoices: [],
    distributions: [],
    approvalsWaiting: [],
  };

  return (
    <div className="relative min-h-screen bg-slate-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Demon Slayer Atmospheric Background Layer */}
      {settings.backgroundStyle === 'demon-slayer' && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="h-full w-full bg-cover bg-center bg-no-repeat transition-opacity duration-300"
            style={{
              backgroundImage: `url('./assets/aistudio/IMG-20261203-WA0014_08bb3833.jpg')`,
              opacity: settings.backgroundOpacity,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-100/78 via-slate-100/65 to-slate-200/80 dark:from-slate-950/75 dark:via-slate-950/65 dark:to-slate-950/85" />
        </div>
      )}

      {/* Startup Greeting Experience */}
      {showStartup && (
        <StartupScreen
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onComplete={() => setShowStartup(false)}
        />
      )}

      {/* Main Desktop Shell */}
      <div className="relative z-10 flex min-h-screen">
        {!settings.officeDisplayMode && (
          <Sidebar
            activePage={activePage}
            onNavigate={setActivePage}
            settings={settings}
            pendingTaskCount={pendingTasks}
            activeReminderCount={activeReminderCount}
            onToggleOfficeMode={() => void handleToggleOfficeMode()}
            onToggleTheme={() => void handleToggleTheme()}
            onReplayStartupGreeting={() => setShowStartup(true)}
          />
        )}

        <main className="min-w-0 flex-1 overflow-y-auto">
          {/* Office Display Mode Compact Top Strip */}
          {settings.officeDisplayMode && (
            <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/85 px-6 py-2.5 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85">
              <div className="flex items-center gap-3">
                <img
                  src="./assets/aistudio/images__1__21962f59.jpeg"
                  alt="Samudera Berlian Intan"
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded bg-white object-contain p-0.5"
                />
                <span className="font-display text-xs font-bold tracking-[0.14em] text-slate-800 dark:text-slate-100">
                  FELIX OFFICE ASSISTANT · OFFICE DISPLAY MODE
                </span>
              </div>
              <div className="flex items-center gap-2">
                {(['dashboard', 'tasks', 'reminders', 'settings'] as ActivePage[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setActivePage(p)}
                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer ${
                      activePage === p
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => void handleToggleOfficeMode()}
                  className="ml-2 inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Exit Office Mode</span>
                </button>
              </div>
            </div>
          )}

          {/* Main Viewport Content */}
          <div className="mx-auto max-w-[1640px] p-6 lg:p-8">
            {/* Compact Top Utility Action Bar on Desktop when not in Office Mode */}
            {!settings.officeDisplayMode && (
              <div className="mb-5 flex items-center justify-between gap-4">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Samudera Berlian Intan · Personal Office Workspace
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleOfficeMode()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-700 backdrop-blur-sm transition-colors hover:bg-white dark:border-slate-800 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:bg-slate-900 cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    <span>Enter Office Mode</span>
                  </button>
                </div>
              </div>
            )}

            {activePage === 'dashboard' && (
              <DashboardPage
                settings={settings}
                now={now}
                tasks={tasks}
                reminders={reminders}
                sbiData={fallbackSbiData}
                totalTasks={totalTasks}
                completedTasks={completedTasks}
                pendingTasks={pendingTasks}
                overdueTasksCount={overdueTasksList.length}
                onNavigate={setActivePage}
                onAddTask={() => {
                  setEditingTask(null);
                  setTaskModalOpen(true);
                }}
                onEditTask={(task) => {
                  setEditingTask(task);
                  setTaskModalOpen(true);
                }}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onAddReminder={() => {
                  setEditingReminder(null);
                  setReminderModalOpen(true);
                }}
                onDismissReminder={handleDismissReminder}
                onSelectAttention={setSelectedAttention}
                onOpenSbiApp={handleOpenSbiApp}
              />
            )}

            {activePage === 'tasks' && (
              <TasksPage
                userName={settings.userName}
                tasks={tasks}
                now={now}
                totalTasks={totalTasks}
                completedTasks={completedTasks}
                onAddTask={() => {
                  setEditingTask(null);
                  setTaskModalOpen(true);
                }}
                onEditTask={(task) => {
                  setEditingTask(task);
                  setTaskModalOpen(true);
                }}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
              />
            )}

            {activePage === 'reminders' && (
              <RemindersPage
                userName={settings.userName}
                reminders={reminders}
                notificationsEnabled={settings.notificationsEnabled}
                onAddReminder={() => {
                  setEditingReminder(null);
                  setReminderModalOpen(true);
                }}
                onEditReminder={(rem) => {
                  setEditingReminder(rem);
                  setReminderModalOpen(true);
                }}
                onToggleDismissed={handleToggleReminderDismissed}
                onDeleteReminder={handleDeleteReminder}
                onTestNotification={handleTestNotification}
              />
            )}

            {activePage === 'settings' && (
              <SettingsPage
                settings={settings}
                isElectron={storageService.isDesktopElectron()}
                onSaveSettings={handleUpdateSettings}
                onToggleOfficeMode={handleToggleOfficeMode}
                onReplayStartupGreeting={() => setShowStartup(true)}
              />
            )}
          </div>
        </main>
      </div>

      {/* Floating Desktop Toast Banners (Reminders / URL prompts) */}
      {banners.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 flex w-full max-w-sm flex-col gap-2.5"
        >
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Bell className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {banner.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {banner.message}
                    </p>
                    {banner.actionLabel && banner.onAction && (
                      <button
                        type="button"
                        onClick={() => {
                          banner.onAction?.();
                          setBanners((prev) => prev.filter((b) => b.id !== banner.id));
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400 cursor-pointer"
                      >
                        <span>{banner.actionLabel}</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBanners((prev) => prev.filter((b) => b.id !== banner.id))}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                  aria-label="Dismiss alert"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        editingTask={editingTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
      />

      <ReminderModal
        isOpen={reminderModalOpen}
        editingReminder={editingReminder}
        onClose={() => {
          setReminderModalOpen(false);
          setEditingReminder(null);
        }}
        onSave={handleSaveReminder}
      />

      <AttentionDetailModal
        selectedCategory={selectedAttention}
        overdueTasks={overdueTasksList}
        sbiData={fallbackSbiData}
        onClose={() => setSelectedAttention(null)}
        onGoToTasks={() => setActivePage('tasks')}
        onOpenSbiApp={handleOpenSbiApp}
      />
    </div>
  );
}
