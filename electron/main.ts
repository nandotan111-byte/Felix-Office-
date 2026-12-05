import { app, BrowserWindow, ipcMain, Menu, Notification, shell } from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import { LocalOfficeDatabase, sanitizeExternalUrlOrEmpty } from '../src/database/sqliteDatabase';
import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../src/types/index';

const APP_USER_MODEL_ID = 'com.samuderaberlianintan.felixoffice';

let mainWindow: BrowserWindow | null = null;
let database: LocalOfficeDatabase | null = null;

function getAppIconPath(): string | undefined {
  const candidates = [
    path.join(__dirname, '..', '..', 'public', 'assets', 'aistudio', 'images__1__21962f59.jpeg'),
    path.join(process.resourcesPath ?? '', 'assets', 'images__1__21962f59.jpeg'),
  ];
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

function applyWindowsStartupSetting(enabled: boolean): boolean {
  try {
    if (process.platform === 'win32' || process.platform === 'darwin') {
      app.setLoginItemSettings({
        openAtLogin: enabled,
        path: app.isPackaged ? app.getPath('exe') : process.execPath,
        args: app.isPackaged ? [] : [path.resolve(__dirname, '..', '..')],
      });
    }
    return app.getLoginItemSettings().openAtLogin;
  } catch (err) {
    console.warn('Could not update OS login item settings:', err);
    return enabled;
  }
}

async function createMainWindow(settings: AppSettings) {
  const preloadPath = path.join(__dirname, 'preload.js');

  mainWindow = new BrowserWindow({
    width: 1600,
    height: 960,
    minWidth: 1024,
    minHeight: 700,
    title: 'FELIX OFFICE ASSISTANT',
    icon: getAppIconPath(),
    autoHideMenuBar: true,
    fullscreen: Boolean(settings.officeDisplayMode),
    backgroundColor: settings.theme === 'dark' ? '#0b1120' : '#f8fafc',
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  // Remove default Electron menu bar for clean corporate desktop experience
  Menu.setApplicationMenu(null);

  // Prevent navigation or popups to arbitrary URLs inside the Electron window
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const safeUrl = sanitizeExternalUrlOrEmpty(url);
    if (safeUrl) {
      void shell.openExternal(safeUrl);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const isDevServer = url.startsWith('http://localhost:3000');
    const isLocalFile = url.startsWith('file://');
    if (!isDevServer && !isLocalFile) {
      event.preventDefault();
    }
  });

  if (!app.isPackaged && process.env.ELECTRON_DEV_URL) {
    await mainWindow.loadURL(process.env.ELECTRON_DEV_URL);
  } else {
    const indexHtmlPath = path.join(__dirname, '..', '..', 'dist', 'index.html');
    await mainWindow.loadFile(indexHtmlPath);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpcHandlers(db: LocalOfficeDatabase) {
  // Tasks
  ipcMain.handle('tasks:list', () => db.listTasks());
  ipcMain.handle('tasks:create', (_event, input: CreateTaskInput) => db.createTask(input));
  ipcMain.handle('tasks:update', (_event, id: string, input: UpdateTaskInput) =>
    db.updateTask(id, input)
  );
  ipcMain.handle('tasks:delete', (_event, id: string) => db.deleteTask(id));

  // Reminders
  ipcMain.handle('reminders:list', () => db.listReminders());
  ipcMain.handle('reminders:create', (_event, input: CreateReminderInput) =>
    db.createReminder(input)
  );
  ipcMain.handle('reminders:update', (_event, id: string, input: UpdateReminderInput) =>
    db.updateReminder(id, input)
  );
  ipcMain.handle('reminders:delete', (_event, id: string) => db.deleteReminder(id));

  // Settings
  ipcMain.handle('settings:get', () => db.getSettings());
  ipcMain.handle('settings:update', (_event, partial: Partial<AppSettings>) => {
    const updated = db.updateSettings(partial);
    if (typeof partial.launchAtStartup === 'boolean') {
      applyWindowsStartupSetting(updated.launchAtStartup);
    }
    if (typeof partial.officeDisplayMode === 'boolean' && mainWindow) {
      mainWindow.setFullScreen(updated.officeDisplayMode);
    }
    return updated;
  });

  // System actions
  ipcMain.handle('system:notify', (_event, payload: { title: string; body: string }) => {
    if (!Notification.isSupported()) return false;
    const title = String(payload?.title ?? 'FELIX OFFICE ASSISTANT').slice(0, 120);
    const body = String(payload?.body ?? '').slice(0, 300);
    const notification = new Notification({
      title,
      body,
      icon: getAppIconPath(),
    });
    notification.on('click', () => {
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();
      }
    });
    notification.show();
    return true;
  });

  ipcMain.handle('system:openExternalUrl', async (_event, url: string) => {
    const safeUrl = sanitizeExternalUrlOrEmpty(String(url ?? ''));
    if (!safeUrl) {
      return {
        ok: false,
        error: 'Invalid or empty URL. Please configure a valid http:// or https:// URL in Settings.',
      };
    }
    await shell.openExternal(safeUrl);
    return { ok: true };
  });

  ipcMain.handle('system:setFullscreen', (_event, enabled: boolean) => {
    if (!mainWindow) return false;
    mainWindow.setFullScreen(Boolean(enabled));
    db.updateSettings({ officeDisplayMode: Boolean(enabled) });
    return mainWindow.isFullScreen();
  });

  ipcMain.handle('system:getFullscreen', () => {
    return mainWindow ? mainWindow.isFullScreen() : false;
  });

  ipcMain.handle('system:setStartupEnabled', (_event, enabled: boolean) => {
    const openAtLogin = applyWindowsStartupSetting(Boolean(enabled));
    db.updateSettings({ launchAtStartup: Boolean(enabled) });
    return { ok: true, openAtLogin };
  });

  ipcMain.handle('system:getStartupStatus', () => {
    if (process.platform === 'win32' || process.platform === 'darwin') {
      return { openAtLogin: app.getLoginItemSettings().openAtLogin };
    }
    return { openAtLogin: db.getSettings().launchAtStartup };
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    if (process.platform === 'win32') {
      app.setAppUserModelId(APP_USER_MODEL_ID);
    }

    const userDataDbPath = path.join(app.getPath('userData'), 'felix-office.db');
    database = new LocalOfficeDatabase(userDataDbPath);
    await database.init();

    const settings = database.getSettings();
    if (app.isPackaged) {
      applyWindowsStartupSetting(settings.launchAtStartup);
    }

    registerIpcHandlers(database);
    await createMainWindow(settings);

    app.on('activate', async () => {
      if (BrowserWindow.getAllWindows().length === 0 && database) {
        await createMainWindow(database.getSettings());
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
