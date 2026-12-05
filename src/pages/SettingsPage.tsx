import { useEffect, useState, type FormEvent } from 'react';
import { Check, Monitor, Play, Save } from 'lucide-react';
import type { AppSettings } from '../types';
import { validateHttpUrl } from '../utils/urlValidator';

interface SettingsPageProps {
  settings: AppSettings;
  isElectron: boolean;
  onSaveSettings: (partial: Partial<AppSettings>) => Promise<void>;
  onToggleOfficeMode: () => Promise<void>;
  onReplayStartupGreeting: () => void;
}

export function SettingsPage({
  settings,
  isElectron,
  onSaveSettings,
  onToggleOfficeMode,
  onReplayStartupGreeting,
}: SettingsPageProps) {
  const [form, setForm] = useState<AppSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [urlError, setUrlError] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUrlError('');

    const sbiCheck = validateHttpUrl(form.sbiInvoiceTaxUrl);
    if (!sbiCheck.valid) {
      setUrlError(`SBI Invoice & Tax Desk URL: ${sbiCheck.error}`);
      return;
    }

    const recCheck = validateHttpUrl(form.receivingInvoiceUrl);
    if (!recCheck.valid) {
      setUrlError(`Receiving Invoice & Distribution URL: ${recCheck.error}`);
      return;
    }

    setSaving(true);
    try {
      await onSaveSettings({
        ...form,
        userName: form.userName.trim() || 'Felix',
        sbiInvoiceTaxUrl: sbiCheck.normalized,
        receivingInvoiceUrl: recCheck.normalized,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/90 bg-white/88 px-6 py-5 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/86">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Settings &amp; Desktop Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Configure personal identity, Windows startup behavior, appearance, and connected SBI office URLs.
          </p>
        </div>

        <button
          type="button"
          onClick={onReplayStartupGreeting}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Play className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          <span>Preview Startup Greeting</span>
        </button>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {urlError && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-5 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/70 dark:text-red-200">
            {urlError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Identity & Greeting */}
          <section className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Personal Profile &amp; Greeting
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="settings-name"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Display Name
                </label>
                <input
                  id="settings-name"
                  type="text"
                  value={form.userName}
                  onChange={(e) => setForm({ ...form, userName: e.target.value })}
                  placeholder="Felix"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-greeting"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Dashboard Greeting Subtitle
                </label>
                <input
                  id="settings-greeting"
                  type="text"
                  value={form.greetingSubtitle}
                  onChange={(e) => setForm({ ...form, greetingSubtitle: e.target.value })}
                  placeholder="Welcome back to your office dashboard."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="space-y-2.5 pt-1">
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    Show greeting when Windows starts
                  </span>
                  <input
                    type="checkbox"
                    checked={form.showGreetingOnStartup}
                    onChange={(e) =>
                      setForm({ ...form, showGreetingOnStartup: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 cursor-pointer">
                  <span className="text-sm text-slate-700 dark:text-slate-200">
                    Skip greeting animation
                  </span>
                  <input
                    type="checkbox"
                    checked={form.skipGreetingAnimation}
                    onChange={(e) =>
                      setForm({ ...form, skipGreetingAnimation: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Appearance & Background */}
          <section className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Theme, Clock &amp; Background
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Theme Mode
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['dark', 'light'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setForm({ ...form, theme: mode })}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors cursor-pointer ${
                        form.theme === mode
                          ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                      }`}
                    >
                      {mode} Mode
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Clock Format
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['24h', '12h'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setForm({ ...form, clockFormat: fmt })}
                      className={`rounded-lg border px-3 py-2 font-mono-tabular text-sm font-medium transition-colors cursor-pointer ${
                        form.clockFormat === fmt
                          ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                      }`}
                    >
                      {fmt === '24h' ? '24-Hour (14:30:00)' : '12-Hour (02:30:00 PM)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Wallpaper Background
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, backgroundStyle: 'demon-slayer' })}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      form.backgroundStyle === 'demon-slayer'
                        ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    Demon Slayer
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, backgroundStyle: 'corporate-clean' })}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      form.backgroundStyle === 'corporate-clean'
                        ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                    }`}
                  >
                    Clean Corporate
                  </button>
                </div>
              </div>

              {form.backgroundStyle === 'demon-slayer' && (
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>Background Visibility</span>
                    <span className="font-mono-tabular">
                      {Math.round(form.backgroundOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.65}
                    step={0.05}
                    value={form.backgroundOpacity}
                    onChange={(e) =>
                      setForm({ ...form, backgroundOpacity: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full accent-sky-600"
                  />
                </div>
              )}
            </div>
          </section>

          {/* Windows Desktop & Office Mode */}
          <section className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Windows Desktop &amp; Notifications
            </h2>

            <div className="mt-4 space-y-4">
              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Launch FELIX OFFICE ASSISTANT when Windows starts
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    {isElectron
                      ? 'Uses official Electron Windows login item settings (no admin rights required).'
                      : 'Saved to local SQLite profile and applied automatically in the Windows Electron app.'}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.launchAtStartup}
                  onChange={(e) => setForm({ ...form, launchAtStartup: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
              </label>

              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Enable Reminder Notifications
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Triggers Windows desktop toast alerts when scheduled reminders arrive.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={form.notificationsEnabled}
                  onChange={(e) =>
                    setForm({ ...form, notificationsEnabled: e.target.checked })
                  }
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
              </label>

              <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
                <div>
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Office Display Mode (Fullscreen)
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Fills 1920×1080 office monitor without browser controls.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void onToggleOfficeMode()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  <Monitor className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                  <span>{settings.officeDisplayMode ? 'Exit Office Mode' : 'Enter Office Mode'}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Connected SBI Application URLs */}
          <section className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              SBI Application URLs (Quick Access)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Enter your company&apos;s real intranet or web application URLs for one-click launch from Quick Access.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="settings-sbi-url"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  SBI Invoice &amp; Tax Desk URL
                </label>
                <input
                  id="settings-sbi-url"
                  type="url"
                  value={form.sbiInvoiceTaxUrl}
                  onChange={(e) => setForm({ ...form, sbiInvoiceTaxUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono-tabular text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="settings-receiving-url"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Receiving Invoice &amp; Distribution System URL
                </label>
                <input
                  id="settings-receiving-url"
                  type="url"
                  value={form.receivingInvoiceUrl}
                  onChange={(e) => setForm({ ...form, receivingInvoiceUrl: e.target.value })}
                  placeholder="https://..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 font-mono-tabular text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-4 rounded-xl border border-slate-200/90 bg-white/90 px-6 py-4 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="h-4 w-4" />
              <span>Settings saved to local database</span>
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
