export type Priority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  notes: string;
  priority: Priority;
  deadline: string | null; // ISO date or YYYY-MM-DDTHH:mm
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  notes?: string;
  priority?: Priority;
  deadline?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  notes?: string;
  priority?: Priority;
  deadline?: string | null;
  completed?: boolean;
}

export interface Reminder {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  notes: string;
  priority: Priority;
  triggered: boolean;
  dismissed: boolean;
  createdAt: string;
}

export interface CreateReminderInput {
  title: string;
  date: string;
  time: string;
  notes?: string;
  priority?: Priority;
}

export interface UpdateReminderInput {
  title?: string;
  date?: string;
  time?: string;
  notes?: string;
  priority?: Priority;
  triggered?: boolean;
  dismissed?: boolean;
}

export type ThemeMode = 'dark' | 'light';
export type ClockFormat = '24h' | '12h';
export type BackgroundStyle = 'demon-slayer' | 'corporate-clean';

export interface AppSettings {
  userName: string;
  greetingSubtitle: string;
  theme: ThemeMode;
  clockFormat: ClockFormat;
  showGreetingOnStartup: boolean;
  skipGreetingAnimation: boolean;
  launchAtStartup: boolean;
  officeDisplayMode: boolean;
  notificationsEnabled: boolean;
  backgroundStyle: BackgroundStyle;
  backgroundOpacity: number;
  sbiInvoiceTaxUrl: string;
  receivingInvoiceUrl: string;
}

export type ActivePage = 'dashboard' | 'tasks' | 'reminders' | 'settings';

// Integration types for SBI Invoice & Tax Desk + Receiving Invoice & Distribution System
export interface PendingInvoice {
  id: string;
  invoiceNumber: string;
  vendorName: string;
  amountLabel: string;
  dueDate: string;
  status: 'Pending Review' | 'Awaiting Tax Match' | 'Overdue' | 'Verified';
  assignedTo: string;
}

export interface PendingTaxDocument {
  id: string;
  documentNumber: string;
  taxPeriod: string;
  counterparty: string;
  status: 'Draft' | 'Pending Approval' | 'Overdue';
  dueDate: string;
}

export interface DistributionItem {
  id: string;
  batchCode: string;
  department: string;
  documentCount: number;
  status: 'Ready to Distribute' | 'In Transit' | 'Delivered';
  updatedAt: string;
}

export interface ApprovalWaitingItem {
  id: string;
  referenceCode: string;
  subject: string;
  requestedBy: string;
  waitingSince: string;
  urgency: Priority;
}

export interface SbiIntegrationData {
  isDemoData: boolean;
  sourceLabel: string;
  lastSyncedAt: string;
  pendingInvoices: PendingInvoice[];
  pendingTaxDocuments: PendingTaxDocument[];
  assignedInvoices: PendingInvoice[];
  distributions: DistributionItem[];
  approvalsWaiting: ApprovalWaitingItem[];
}

export interface AttentionCategoryItem {
  id: 'overdue-tasks' | 'pending-invoices' | 'pending-tax' | 'approvals-waiting';
  title: string;
  count: number;
  severity: 'critical' | 'warning' | 'caution';
  isDemoData: boolean;
  description: string;
}

export interface ElectronBridgeAPI {
  isElectron: true;
  platform: string;
  tasks: {
    list: () => Promise<Task[]>;
    create: (input: CreateTaskInput) => Promise<Task>;
    update: (id: string, input: UpdateTaskInput) => Promise<Task | null>;
    delete: (id: string) => Promise<boolean>;
  };
  reminders: {
    list: () => Promise<Reminder[]>;
    create: (input: CreateReminderInput) => Promise<Reminder>;
    update: (id: string, input: UpdateReminderInput) => Promise<Reminder | null>;
    delete: (id: string) => Promise<boolean>;
  };
  settings: {
    get: () => Promise<AppSettings>;
    update: (partial: Partial<AppSettings>) => Promise<AppSettings>;
  };
  system: {
    notify: (payload: { title: string; body: string }) => Promise<boolean>;
    openExternalUrl: (url: string) => Promise<{ ok: boolean; error?: string }>;
    setFullscreen: (enabled: boolean) => Promise<boolean>;
    getFullscreen: () => Promise<boolean>;
    setStartupEnabled: (enabled: boolean) => Promise<{ ok: boolean; openAtLogin: boolean }>;
    getStartupStatus: () => Promise<{ openAtLogin: boolean }>;
  };
}

declare global {
  interface Window {
    electronAPI?: ElectronBridgeAPI;
  }
}
