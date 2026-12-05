import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  Reminder,
  Task,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../types';

function isElectronEnv(): boolean {
  return typeof window !== 'undefined' && Boolean(window.electronAPI?.isElectron);
}

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // ignore non-json error bodies
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const storageService = {
  isDesktopElectron(): boolean {
    return isElectronEnv();
  },

  // ---- TASKS ----
  async getTasks(): Promise<Task[]> {
    if (isElectronEnv()) {
      return window.electronAPI!.tasks.list();
    }
    return apiRequest<Task[]>('/api/tasks');
  },

  async createTask(input: CreateTaskInput): Promise<Task> {
    if (isElectronEnv()) {
      return window.electronAPI!.tasks.create(input);
    }
    return apiRequest<Task>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task | null> {
    if (isElectronEnv()) {
      return window.electronAPI!.tasks.update(id, input);
    }
    return apiRequest<Task>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  async deleteTask(id: string): Promise<boolean> {
    if (isElectronEnv()) {
      return window.electronAPI!.tasks.delete(id);
    }
    const res = await apiRequest<{ ok: boolean }>(`/api/tasks/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return Boolean(res.ok);
  },

  // ---- REMINDERS ----
  async getReminders(): Promise<Reminder[]> {
    if (isElectronEnv()) {
      return window.electronAPI!.reminders.list();
    }
    return apiRequest<Reminder[]>('/api/reminders');
  },

  async createReminder(input: CreateReminderInput): Promise<Reminder> {
    if (isElectronEnv()) {
      return window.electronAPI!.reminders.create(input);
    }
    return apiRequest<Reminder>('/api/reminders', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updateReminder(id: string, input: UpdateReminderInput): Promise<Reminder | null> {
    if (isElectronEnv()) {
      return window.electronAPI!.reminders.update(id, input);
    }
    return apiRequest<Reminder>(`/api/reminders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  async deleteReminder(id: string): Promise<boolean> {
    if (isElectronEnv()) {
      return window.electronAPI!.reminders.delete(id);
    }
    const res = await apiRequest<{ ok: boolean }>(`/api/reminders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return Boolean(res.ok);
  },

  // ---- SETTINGS ----
  async getSettings(): Promise<AppSettings> {
    if (isElectronEnv()) {
      return window.electronAPI!.settings.get();
    }
    return apiRequest<AppSettings>('/api/settings');
  },

  async updateSettings(partial: Partial<AppSettings>): Promise<AppSettings> {
    if (isElectronEnv()) {
      return window.electronAPI!.settings.update(partial);
    }
    return apiRequest<AppSettings>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(partial),
    });
  },

  // ---- SYSTEM / DESKTOP CONTROLS ----
  async setFullscreen(enabled: boolean): Promise<boolean> {
    if (isElectronEnv()) {
      return window.electronAPI!.system.setFullscreen(enabled);
    }
    if (typeof document !== 'undefined') {
      try {
        if (enabled && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
          return true;
        }
        if (!enabled && document.fullscreenElement) {
          await document.exitFullscreen();
          return false;
        }
      } catch {
        // Fallback: layout still switches to Office Display Mode cleanly
      }
    }
    return enabled;
  },

  async setWindowsStartup(enabled: boolean): Promise<{ ok: boolean; openAtLogin: boolean }> {
    if (isElectronEnv()) {
      return window.electronAPI!.system.setStartupEnabled(enabled);
    }
    await this.updateSettings({ launchAtStartup: enabled });
    return { ok: true, openAtLogin: enabled };
  },

  async openExternalApplication(url: string): Promise<{ ok: boolean; error?: string }> {
    const trimmed = url.trim();
    if (!trimmed) {
      return {
        ok: false,
        error: 'No URL configured yet. Please set the application URL in Settings.',
      };
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return { ok: false, error: 'Only http:// and https:// URLs are allowed.' };
      }

      if (isElectronEnv()) {
        return window.electronAPI!.system.openExternalUrl(parsed.toString());
      }

      // In browser mode, navigate via safe anchor element with noopener/noreferrer
      const link = document.createElement('a');
      link.href = parsed.toString();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Configured URL is invalid.' };
    }
  },
};
