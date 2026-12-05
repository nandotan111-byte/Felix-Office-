export interface DesktopNotificationPayload {
  title: string;
  body: string;
}

export const notificationService = {
  async sendDesktopNotification(payload: DesktopNotificationPayload): Promise<boolean> {
    // 1. Prefer native Electron Notification API on Windows desktop
    if (typeof window !== 'undefined' && window.electronAPI?.isElectron) {
      try {
        return await window.electronAPI.system.notify(payload);
      } catch {
        return false;
      }
    }

    // 2. Web Notification API fallback when running in browser
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'granted') {
          new Notification(payload.title, {
            body: payload.body,
            icon: './assets/aistudio/images__1__21962f59.jpeg',
          });
          return true;
        }
        if (Notification.permission !== 'denied') {
          const perm = await Notification.requestPermission();
          if (perm === 'granted') {
            new Notification(payload.title, {
              body: payload.body,
              icon: './assets/aistudio/images__1__21962f59.jpeg',
            });
            return true;
          }
        }
      } catch {
        return false;
      }
    }

    return false;
  },
};
