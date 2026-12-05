import { ChevronRight } from 'lucide-react';
import type { AttentionCategoryItem, SbiIntegrationData } from '../types';

interface AttentionPanelProps {
  userName: string;
  overdueCount: number;
  sbiData: SbiIntegrationData;
  onSelectCategory: (category: AttentionCategoryItem) => void;
}

export function AttentionPanel({
  userName,
  overdueCount,
  sbiData,
  onSelectCategory,
}: AttentionPanelProps) {
  const safeName = userName.trim() || 'Felix';

  const items: AttentionCategoryItem[] = [
    {
      id: 'overdue-tasks',
      title: `${overdueCount} overdue ${overdueCount === 1 ? 'task' : 'tasks'}`,
      count: overdueCount,
      severity: 'critical',
      isDemoData: false,
      description: 'Tasks from your personal list that have passed their deadline.',
    },
    {
      id: 'pending-invoices',
      title: `${sbiData.pendingInvoices.length} invoices pending`,
      count: sbiData.pendingInvoices.length,
      severity: 'warning',
      isDemoData: sbiData.isDemoData,
      description: 'Invoices waiting for review or verification in SBI Invoice & Tax Desk.',
    },
    {
      id: 'pending-tax',
      title: `${sbiData.pendingTaxDocuments.length} tax documents pending`,
      count: sbiData.pendingTaxDocuments.length,
      severity: 'caution',
      isDemoData: sbiData.isDemoData,
      description: 'Tax invoices / e-Faktur items requiring follow-up.',
    },
    {
      id: 'approvals-waiting',
      title: `${sbiData.approvalsWaiting.length} approval waiting`,
      count: sbiData.approvalsWaiting.length,
      severity: 'caution',
      isDemoData: sbiData.isDemoData,
      description: 'Distribution or accounting approval requests awaiting sign-off.',
    },
  ];

  const markerForSeverity = (severity: AttentionCategoryItem['severity']) => {
    if (severity === 'critical') return '🔴';
    if (severity === 'warning') return '🟠';
    return '🟡';
  };

  return (
    <section
      aria-label="Needs Attention"
      className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
          {safeName}, You Need to Check This
        </h3>
        {sbiData.isDemoData && (
          <span className="font-mono-tabular text-[11px] font-semibold tracking-wider text-amber-600 dark:text-amber-400">
            DEMO DATA
          </span>
        )}
      </div>

      <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800/80">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectCategory(item)}
            className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50 rounded-md px-2 -mx-2 cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="text-sm">
                {item.id === 'approvals-waiting' ? '⚠️' : markerForSeverity(item.severity)}
              </span>
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {item.title}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {item.isDemoData && (
                <span className="font-mono-tabular text-[10px] font-medium text-slate-400 dark:text-slate-500">
                  DEMO
                </span>
              )}
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
