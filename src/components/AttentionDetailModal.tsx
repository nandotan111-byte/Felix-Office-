import { ExternalLink, X } from 'lucide-react';
import type { AttentionCategoryItem, SbiIntegrationData, Task } from '../types';
import { formatDeadlineDisplay } from '../utils/dateTimeUtils';

interface AttentionDetailModalProps {
  selectedCategory: AttentionCategoryItem | null;
  overdueTasks: Task[];
  sbiData: SbiIntegrationData;
  onClose: () => void;
  onGoToTasks: () => void;
  onOpenSbiApp: (app: 'sbi' | 'receiving') => void;
}

export function AttentionDetailModal({
  selectedCategory,
  overdueTasks,
  sbiData,
  onClose,
  onGoToTasks,
  onOpenSbiApp,
}: AttentionDetailModalProps) {
  if (!selectedCategory) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attention-modal-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <h3
                id="attention-modal-title"
                className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50"
              >
                {selectedCategory.title}
              </h3>
              {selectedCategory.isDemoData && (
                <span className="font-mono-tabular text-xs font-semibold tracking-wider text-amber-600 dark:text-amber-400">
                  DEMO DATA
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {selectedCategory.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
            aria-label="Close detail dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 max-h-[55vh] overflow-y-auto">
          {selectedCategory.id === 'overdue-tasks' && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {overdueTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No overdue tasks right now.
                </p>
              ) : (
                overdueTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Deadline: {formatDeadlineDisplay(task.deadline)}
                        {task.notes ? ` · ${task.notes}` : ''}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-red-600 dark:text-red-400">
                      OVERDUE
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {selectedCategory.id === 'pending-invoices' && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3">Invoice</th>
                  <th className="py-2 pr-3">Vendor</th>
                  <th className="py-2 pr-3">Due</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {sbiData.pendingInvoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-2.5 pr-3 font-mono-tabular text-xs font-medium text-slate-900 dark:text-slate-100">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                      <div>{inv.vendorName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{inv.status}</div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono-tabular text-xs text-slate-600 dark:text-slate-400">
                      {inv.dueDate}
                    </td>
                    <td className="py-2.5 text-right font-mono-tabular font-medium text-slate-900 dark:text-slate-100">
                      {inv.amountLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedCategory.id === 'pending-tax' && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3">Tax Document</th>
                  <th className="py-2 pr-3">Counterparty</th>
                  <th className="py-2 pr-3">Period</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {sbiData.pendingTaxDocuments.map((doc) => (
                  <tr key={doc.id}>
                    <td className="py-2.5 pr-3 font-mono-tabular text-xs font-medium text-slate-900 dark:text-slate-100">
                      {doc.documentNumber}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                      {doc.counterparty}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-slate-600 dark:text-slate-400">
                      {doc.taxPeriod}
                    </td>
                    <td className="py-2.5 text-right text-xs font-semibold text-amber-600 dark:text-amber-400">
                      {doc.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedCategory.id === 'approvals-waiting' && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {sbiData.approvalsWaiting.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.subject}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.referenceCode} · Requested by {item.requestedBy} · {item.waitingSince}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    Waiting Approval
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
          {selectedCategory.id === 'overdue-tasks' ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToTasks();
              }}
              className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 cursor-pointer"
            >
              Manage in All Tasks
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSbiApp(
                  selectedCategory.id === 'pending-invoices' ||
                    selectedCategory.id === 'pending-tax'
                    ? 'sbi'
                    : 'receiving'
                );
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-500 cursor-pointer"
            >
              <span>Open Connected System</span>
              <ExternalLink className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
