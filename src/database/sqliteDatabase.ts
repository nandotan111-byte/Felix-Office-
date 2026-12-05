import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  Priority,
  Reminder,
  Task,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../types/index';

export const DEFAULT_SETTINGS: AppSettings = {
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

const VALID_PRIORITIES = new Set<Priority>(['high', 'medium', 'low']);

function sanitizePriority(p?: string): Priority {
  if (p && VALID_PRIORITIES.has(p as Priority)) {
    return p as Priority;
  }
  return 'medium';
}

function getTodayDateString(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export class LocalOfficeDatabase {
  private db: Database | null = null;
  private dbPath: string;
  private initPromise: Promise<void> | null = null;

  constructor(dbPath: string) {
    this.dbPath = dbPath;
  }

  public async init(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const wasmPath = this.resolveWasmPath();
      const SQL: SqlJsStatic = await initSqlJs({
        locateFile: () => wasmPath,
      });

      if (fs.existsSync(this.dbPath)) {
        const fileBuffer = fs.readFileSync(this.dbPath);
        this.db = new SQL.Database(fileBuffer);
      } else {
        this.db = new SQL.Database();
      }

      this.createSchema();
      this.seedDefaultsIfNeeded();
      this.persist();
    })();

    return this.initPromise;
  }

  private resolveWasmPath(): string {
    const candidates = [
      path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
      typeof process.resourcesPath === 'string'
        ? path.join(process.resourcesPath, 'sql-wasm.wasm')
        : '',
      typeof process.resourcesPath === 'string'
        ? path.join(process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
        : '',
      typeof process.resourcesPath === 'string'
        ? path.join(process.resourcesPath, 'app', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm')
        : '',
    ].filter(Boolean);

    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    }

    return path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
  }

  private ensureDb(): Database {
    if (!this.db) {
      throw new Error('SQLite database has not been initialized');
    }
    return this.db;
  }

  private createSchema(): void {
    const db = this.ensureDb();
    db.run(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        priority TEXT NOT NULL DEFAULT 'medium',
        deadline TEXT,
        completed INTEGER NOT NULL DEFAULT 0,
        completed_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS reminders (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        priority TEXT NOT NULL DEFAULT 'medium',
        triggered INTEGER NOT NULL DEFAULT 0,
        dismissed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS app_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  }

  private seedDefaultsIfNeeded(): void {
    const db = this.ensureDb();

    // Ensure every setting key exists without overwriting existing user preferences
    const insertSettingStmt = db.prepare(
      'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
    );
    for (const [key, val] of Object.entries(DEFAULT_SETTINGS)) {
      insertSettingStmt.run([key, JSON.stringify(val)]);
    }
    insertSettingStmt.free();

    // Seed initial sample tasks & reminder only once
    const metaStmt = db.prepare('SELECT value FROM app_meta WHERE key = ?');
    metaStmt.bind(['initial_seed_v1']);
    const alreadySeeded = metaStmt.step();
    metaStmt.free();

    if (!alreadySeeded) {
      const nowIso = new Date().toISOString();
      const today = getTodayDateString(0);
      const yesterday = getTodayDateString(-1);

      const initialTasks: Array<Omit<Task, 'id'> & { id: string }> = [
        {
          id: crypto.randomUUID(),
          title: 'Check incoming invoices',
          notes: 'Verify vendor invoice batches received this morning.',
          priority: 'medium',
          deadline: `${today}T10:30`,
          completed: true,
          completedAt: nowIso,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: crypto.randomUUID(),
          title: 'Follow up pending tax invoice',
          notes: 'Confirm e-Faktur serial numbers with accounting.',
          priority: 'high',
          deadline: `${today}T16:00`,
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: crypto.randomUUID(),
          title: 'Distribute documents',
          notes: 'Route signed receiving slips to warehouse and finance.',
          priority: 'medium',
          deadline: `${today}T17:00`,
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: crypto.randomUUID(),
          title: 'Submit daily report',
          notes: 'End-of-day summary for Samudera Berlian Intan operations.',
          priority: 'low',
          deadline: `${today}T17:30`,
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: crypto.randomUUID(),
          title: 'Reconcile vendor delivery note #DN-408',
          notes: 'Pending signature verification from yesterday.',
          priority: 'high',
          deadline: `${yesterday}T17:00`,
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
      ];

      const insertTaskStmt = db.prepare(`
        INSERT INTO tasks (id, title, notes, priority, deadline, completed, completed_at, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const task of initialTasks) {
        insertTaskStmt.run([
          task.id,
          task.title,
          task.notes,
          task.priority,
          task.deadline,
          task.completed ? 1 : 0,
          task.completedAt,
          task.createdAt,
          task.updatedAt,
        ]);
      }
      insertTaskStmt.free();

      const insertReminderStmt = db.prepare(`
        INSERT INTO reminders (id, title, date, time, notes, priority, triggered, dismissed, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      insertReminderStmt.run([
        crypto.randomUUID(),
        'Follow up invoice ABC.',
        today,
        '14:00',
        'Check payment status and confirm tax receipt.',
        'high',
        0,
        0,
        nowIso,
      ]);
      insertReminderStmt.free();

      const insertMetaStmt = db.prepare(
        'INSERT INTO app_meta (key, value) VALUES (?, ?)'
      );
      insertMetaStmt.run(['initial_seed_v1', nowIso]);
      insertMetaStmt.free();
    }
  }

  private persist(): void {
    const db = this.ensureDb();
    const binary = db.export();
    const tmpPath = `${this.dbPath}.tmp`;
    fs.writeFileSync(tmpPath, Buffer.from(binary));
    fs.renameSync(tmpPath, this.dbPath);
  }

  // ---- TASKS ----

  public listTasks(): Task[] {
    const db = this.ensureDb();
    const stmt = db.prepare(`
      SELECT id, title, notes, priority, deadline, completed, completed_at, created_at, updated_at
      FROM tasks
      ORDER BY completed ASC, created_at DESC
    `);
    const tasks: Task[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as Record<string, unknown>;
      tasks.push({
        id: String(row.id),
        title: String(row.title),
        notes: String(row.notes ?? ''),
        priority: sanitizePriority(String(row.priority ?? 'medium')),
        deadline: row.deadline ? String(row.deadline) : null,
        completed: Number(row.completed) === 1,
        completedAt: row.completed_at ? String(row.completed_at) : null,
        createdAt: String(row.created_at),
        updatedAt: String(row.updated_at),
      });
    }
    stmt.free();
    return tasks;
  }

  public createTask(input: CreateTaskInput): Task {
    const db = this.ensureDb();
    const title = (input.title ?? '').trim().slice(0, 240);
    if (!title) {
      throw new Error('Task title is required');
    }

    const nowIso = new Date().toISOString();
    const task: Task = {
      id: crypto.randomUUID(),
      title,
      notes: (input.notes ?? '').trim().slice(0, 2000),
      priority: sanitizePriority(input.priority),
      deadline: input.deadline ? String(input.deadline).trim() : null,
      completed: false,
      completedAt: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const stmt = db.prepare(`
      INSERT INTO tasks (id, title, notes, priority, deadline, completed, completed_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run([
      task.id,
      task.title,
      task.notes,
      task.priority,
      task.deadline,
      0,
      null,
      task.createdAt,
      task.updatedAt,
    ]);
    stmt.free();
    this.persist();
    return task;
  }

  public updateTask(id: string, input: UpdateTaskInput): Task | null {
    const db = this.ensureDb();
    const existing = this.listTasks().find((t) => t.id === id);
    if (!existing) return null;

    const nowIso = new Date().toISOString();
    const nextTitle =
      input.title !== undefined ? input.title.trim().slice(0, 240) : existing.title;
    if (!nextTitle) {
      throw new Error('Task title cannot be empty');
    }

    const nextNotes =
      input.notes !== undefined ? input.notes.trim().slice(0, 2000) : existing.notes;
    const nextPriority =
      input.priority !== undefined ? sanitizePriority(input.priority) : existing.priority;
    const nextDeadline =
      input.deadline !== undefined
        ? input.deadline
          ? String(input.deadline).trim()
          : null
        : existing.deadline;
    const nextCompleted =
      input.completed !== undefined ? Boolean(input.completed) : existing.completed;
    const nextCompletedAt =
      input.completed !== undefined
        ? nextCompleted
          ? existing.completedAt ?? nowIso
          : null
        : existing.completedAt;

    const stmt = db.prepare(`
      UPDATE tasks
      SET title = ?, notes = ?, priority = ?, deadline = ?, completed = ?, completed_at = ?, updated_at = ?
      WHERE id = ?
    `);
    stmt.run([
      nextTitle,
      nextNotes,
      nextPriority,
      nextDeadline,
      nextCompleted ? 1 : 0,
      nextCompletedAt,
      nowIso,
      id,
    ]);
    stmt.free();
    this.persist();

    return {
      ...existing,
      title: nextTitle,
      notes: nextNotes,
      priority: nextPriority,
      deadline: nextDeadline,
      completed: nextCompleted,
      completedAt: nextCompletedAt,
      updatedAt: nowIso,
    };
  }

  public deleteTask(id: string): boolean {
    const db = this.ensureDb();
    const stmt = db.prepare('DELETE FROM tasks WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    const changes = db.getRowsModified();
    this.persist();
    return changes > 0;
  }

  // ---- REMINDERS ----

  public listReminders(): Reminder[] {
    const db = this.ensureDb();
    const stmt = db.prepare(`
      SELECT id, title, date, time, notes, priority, triggered, dismissed, created_at
      FROM reminders
      ORDER BY date ASC, time ASC
    `);
    const reminders: Reminder[] = [];
    while (stmt.step()) {
      const row = stmt.getAsObject() as Record<string, unknown>;
      reminders.push({
        id: String(row.id),
        title: String(row.title),
        date: String(row.date),
        time: String(row.time),
        notes: String(row.notes ?? ''),
        priority: sanitizePriority(String(row.priority ?? 'medium')),
        triggered: Number(row.triggered) === 1,
        dismissed: Number(row.dismissed) === 1,
        createdAt: String(row.created_at),
      });
    }
    stmt.free();
    return reminders;
  }

  public createReminder(input: CreateReminderInput): Reminder {
    const db = this.ensureDb();
    const title = (input.title ?? '').trim().slice(0, 240);
    if (!title) throw new Error('Reminder title is required');
    if (!input.date || !input.time) throw new Error('Reminder date and time are required');

    const nowIso = new Date().toISOString();
    const reminder: Reminder = {
      id: crypto.randomUUID(),
      title,
      date: String(input.date).trim(),
      time: String(input.time).trim(),
      notes: (input.notes ?? '').trim().slice(0, 1000),
      priority: sanitizePriority(input.priority),
      triggered: false,
      dismissed: false,
      createdAt: nowIso,
    };

    const stmt = db.prepare(`
      INSERT INTO reminders (id, title, date, time, notes, priority, triggered, dismissed, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run([
      reminder.id,
      reminder.title,
      reminder.date,
      reminder.time,
      reminder.notes,
      reminder.priority,
      0,
      0,
      reminder.createdAt,
    ]);
    stmt.free();
    this.persist();
    return reminder;
  }

  public updateReminder(id: string, input: UpdateReminderInput): Reminder | null {
    const db = this.ensureDb();
    const existing = this.listReminders().find((r) => r.id === id);
    if (!existing) return null;

    const next: Reminder = {
      ...existing,
      title: input.title !== undefined ? input.title.trim().slice(0, 240) : existing.title,
      date: input.date !== undefined ? String(input.date).trim() : existing.date,
      time: input.time !== undefined ? String(input.time).trim() : existing.time,
      notes: input.notes !== undefined ? input.notes.trim().slice(0, 1000) : existing.notes,
      priority: input.priority !== undefined ? sanitizePriority(input.priority) : existing.priority,
      triggered: input.triggered !== undefined ? Boolean(input.triggered) : existing.triggered,
      dismissed: input.dismissed !== undefined ? Boolean(input.dismissed) : existing.dismissed,
    };

    if (!next.title) throw new Error('Reminder title cannot be empty');

    const stmt = db.prepare(`
      UPDATE reminders
      SET title = ?, date = ?, time = ?, notes = ?, priority = ?, triggered = ?, dismissed = ?
      WHERE id = ?
    `);
    stmt.run([
      next.title,
      next.date,
      next.time,
      next.notes,
      next.priority,
      next.triggered ? 1 : 0,
      next.dismissed ? 1 : 0,
      id,
    ]);
    stmt.free();
    this.persist();
    return next;
  }

  public deleteReminder(id: string): boolean {
    const db = this.ensureDb();
    const stmt = db.prepare('DELETE FROM reminders WHERE id = ?');
    stmt.run([id]);
    stmt.free();
    const changes = db.getRowsModified();
    this.persist();
    return changes > 0;
  }

  // ---- SETTINGS ----

  public getSettings(): AppSettings {
    const db = this.ensureDb();
    const stmt = db.prepare('SELECT key, value FROM settings');
    const result: Record<string, unknown> = { ...DEFAULT_SETTINGS };

    while (stmt.step()) {
      const row = stmt.getAsObject() as { key: string; value: string };
      if (row.key in DEFAULT_SETTINGS) {
        try {
          result[row.key] = JSON.parse(row.value);
        } catch {
          result[row.key] = row.value;
        }
      }
    }
    stmt.free();
    return result as unknown as AppSettings;
  }

  public updateSettings(partial: Partial<AppSettings>): AppSettings {
    const db = this.ensureDb();
    const current = this.getSettings();
    const merged: AppSettings = { ...current };

    if (typeof partial.userName === 'string') {
      const trimmed = partial.userName.trim().slice(0, 80);
      merged.userName = trimmed || 'Felix';
    }
    if (typeof partial.greetingSubtitle === 'string') {
      merged.greetingSubtitle = partial.greetingSubtitle.trim().slice(0, 160);
    }
    if (partial.theme === 'dark' || partial.theme === 'light') {
      merged.theme = partial.theme;
    }
    if (partial.clockFormat === '24h' || partial.clockFormat === '12h') {
      merged.clockFormat = partial.clockFormat;
    }
    if (typeof partial.showGreetingOnStartup === 'boolean') {
      merged.showGreetingOnStartup = partial.showGreetingOnStartup;
    }
    if (typeof partial.skipGreetingAnimation === 'boolean') {
      merged.skipGreetingAnimation = partial.skipGreetingAnimation;
    }
    if (typeof partial.launchAtStartup === 'boolean') {
      merged.launchAtStartup = partial.launchAtStartup;
    }
    if (typeof partial.officeDisplayMode === 'boolean') {
      merged.officeDisplayMode = partial.officeDisplayMode;
    }
    if (typeof partial.notificationsEnabled === 'boolean') {
      merged.notificationsEnabled = partial.notificationsEnabled;
    }
    if (partial.backgroundStyle === 'demon-slayer' || partial.backgroundStyle === 'corporate-clean') {
      merged.backgroundStyle = partial.backgroundStyle;
    }
    if (typeof partial.backgroundOpacity === 'number' && !Number.isNaN(partial.backgroundOpacity)) {
      merged.backgroundOpacity = Math.min(0.75, Math.max(0.08, partial.backgroundOpacity));
    }
    if (typeof partial.sbiInvoiceTaxUrl === 'string') {
      merged.sbiInvoiceTaxUrl = sanitizeExternalUrlOrEmpty(partial.sbiInvoiceTaxUrl);
    }
    if (typeof partial.receivingInvoiceUrl === 'string') {
      merged.receivingInvoiceUrl = sanitizeExternalUrlOrEmpty(partial.receivingInvoiceUrl);
    }

    const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
    for (const [key, val] of Object.entries(merged)) {
      stmt.run([key, JSON.stringify(val)]);
    }
    stmt.free();
    this.persist();
    return merged;
  }
}

export function sanitizeExternalUrlOrEmpty(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Reject malformed URLs or unsafe schemes (javascript:, file:, data:)
  }
  return '';
}
