import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { CreateReminderInput, Priority, Reminder } from '../types';
import { getTodayInputDate } from '../utils/dateTimeUtils';

interface ReminderModalProps {
  isOpen: boolean;
  editingReminder: Reminder | null;
  onClose: () => void;
  onSave: (input: CreateReminderInput, editingId?: string) => Promise<void>;
}

export function ReminderModal({
  isOpen,
  editingReminder,
  onClose,
  onSave,
}: ReminderModalProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getTodayInputDate());
  const [time, setTime] = useState('14:00');
  const [priority, setPriority] = useState<Priority>('medium');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingReminder) {
      setTitle(editingReminder.title);
      setDate(editingReminder.date);
      setTime(editingReminder.time);
      setPriority(editingReminder.priority);
      setNotes(editingReminder.notes);
    } else {
      const now = new Date();
      now.setMinutes(now.getMinutes() + 15);
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      setTitle('');
      setDate(getTodayInputDate());
      setTime(`${hh}:${mm}`);
      setPriority('high');
      setNotes('');
    }
    setError('');
  }, [isOpen, editingReminder]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Reminder title is required.');
      return;
    }
    if (!date || !time) {
      setError('Please pick both date and time.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          title: title.trim(),
          date,
          time,
          priority,
          notes: notes.trim(),
        },
        editingReminder?.id
      );
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Failed to save reminder.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <h3
            id="reminder-modal-title"
            className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50"
          >
            {editingReminder ? 'Edit Reminder' : 'New Reminder'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="reminder-title-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Reminder Title
            </label>
            <input
              id="reminder-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='e.g. Follow up invoice ABC.'
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="reminder-date-input"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Date
              </label>
              <input
                id="reminder-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="reminder-time-input"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Time
              </label>
              <input
                id="reminder-time-input"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Priority
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['high', 'medium', 'low'] as Priority[]).map((p) => {
                const active = priority === p;
                const label = p === 'high' ? '🔴 High' : p === 'medium' ? '🟡 Medium' : '🟢 Low';
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-sky-600 bg-sky-50 text-sky-900 dark:border-sky-500 dark:bg-sky-950/60 dark:text-sky-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="reminder-notes-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Notes
            </label>
            <textarea
              id="reminder-notes-input"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional reminder message or context..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : editingReminder ? 'Save Reminder' : 'Create Reminder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
