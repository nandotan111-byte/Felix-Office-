import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppSettings,
  CreateReminderInput,
  CreateTaskInput,
  ElectronBridgeAPI,
  UpdateReminderInput,
  UpdateTaskInput,
} from '../src/types/index';

const electronAPI: ElectronBridgeAPI = {
  isElectron: true,
  platform: process.platform,
  tasks: {
    list: () => ipcRenderer.invoke('tasks:list'),
    create: (input: CreateTaskInput) => ipcRenderer.invoke('tasks:create', input),
    update: (id: string, input: UpdateTaskInput) => ipcRenderer.invoke('tasks:update', id, input),
    delete: (id: string) => ipcRenderer.invoke('tasks:delete', id),
  },
  reminders: {
    list: () => ipcRenderer.invoke('reminders:list'),
    create: (input: CreateReminderInput) => ipcRenderer.invoke('reminders:create', input),
    update: (id: string, input: UpdateReminderInput) =>
      ipcRenderer.invoke('reminders:update', id, input),
    delete: (id: string) => ipcRenderer.invoke('reminders:delete', id),
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (partial: Partial<AppSettings>) => ipcRenderer.invoke('settings:update', partial),
  },
  system: {
    notify: (payload: { title: string; body: string }) =>
      ipcRenderer.invoke('system:notify', payload),
    openExternalUrl: (url: string) => ipcRenderer.invoke('system:openExternalUrl', url),
    setFullscreen: (enabled: boolean) => ipcRenderer.invoke('system:setFullscreen', enabled),
    getFullscreen: () => ipcRenderer.invoke('system:getFullscreen'),
    setStartupEnabled: (enabled: boolean) =>
      ipcRenderer.invoke('system:setStartupEnabled', enabled),
    getStartupStatus: () => ipcRenderer.invoke('system:getStartupStatus'),
  },
};

contextBridge.exposeInMainWorld('electronAPI', electronAPI);
