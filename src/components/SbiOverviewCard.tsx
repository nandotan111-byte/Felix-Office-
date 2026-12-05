import { useState } from 'react';
import { ExternalLink, FileCheck2 } from 'lucide-react';
import type { SbiIntegrationData } from '../types';

interface SbiOverviewCardProps {
  userName: string;
  sbiData: SbiIntegrationData;
  tasksTodayCount: number;
  overdueTasksCount: number;
  sbiUrlConfigured: boolean;
  receivingUrlConfigured: boolean;
  onOpenSbiApp: (appKey: 'sbi' | 'receiving') => void;
}

type SbiTab = 'summary' | 'invoices' | 'tax' | 'distribution';

export function SbiOverviewCard({
  userName,
  sbiData,
  tasksTodayCount,
  overdueTasksCount,
  sbiUrlConfigured,
  receivingUrlConfigured,
  onOpenSbiApp,
}: SbiOverviewCardProps) {
  const [activeTab, setActiveTab] = useState<SbiTab>('summary');
  const safeName = userName.trim() || 'Felix';

  return (
    <section
      aria-label="SBI Integration Summary"
      className="rounded-xl border border-slate-200/90 bg-white/90 p-6 backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/88"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            {safeName}, You Have:
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            SBI Invoice &amp; Tax Desk · Receiving &amp; Distribution
          </p>
        </div>

        <span className="font-mono-tabular text-[11px] font-semibold tracking-wider text-amber-600 dark:text-amber-400">
          {sbiData.sourceLabel}
        </span>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="mt-4 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800/80">
        {(
          [
            { id: 'summary', label: 'Overview' },
            { id: 'invoices', label: 'Assigned Invoices' },
            { id: 'tax', label: 'Tax Status' },
            { id: 'distribution', label: 'Distribution' },
          ] as Array<{ id: SbiTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === 'summary' && (
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-700 dark:text-slate-200">
                📥 {sbiData.pendingInvoices.length} invoices waiting
              </span>
              <span className="font-mono-tabular text-xs text-slate-400 dark:text-slate-500">
                DEMO DATA
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-700 dark:text-slate-200">
                📑 {sbiData.pendingTaxDocuments.length} tax documents pending
              </span>
              <span className="font-mono-tabular text-xs text-slate-400 dark:text-slate-500">
                DEMO DATA
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-700 dark:text-slate-200">
                📋 {tasksTodayCount} tasks today
              </span>
              <span className="font-mono-tabular text-xs text-sky-600 dark:text-sky-400">
                LIVE
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-700 dark:text-slate-200">
                ⚠️ {overdueTasksCount} overdue {overdueTasksCount === 1 ? 'item' : 'items'}
              </span>
              <span className="font-mono-tabular text-xs text-red-600 dark:text-red-400">
                LIVE
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800/80">
              <button
                type="button"
                onClick={() => onOpenSbiApp('sbi')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>Open SBI Desk</span>
                <ExternalLink className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onOpenSbiApp('receiving')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>Open Receiving</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            {(!sbiUrlConfigured || !receivingUrlConfigured) && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Configure production app URLs in Settings to launch external systems directly.
              </p>
            )}
          </div>
        )}

        {activeTab === 'invoices' && (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {sbiData.assignedInvoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                    {inv.invoiceNumber}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">{inv.vendorName}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono-tabular font-semibold text-slate-800 dark:text-slate-200">
                    {inv.amountLabel}
                  </p>
                  <p
                    className={
                      inv.status === 'Overdue'
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }
                  >
                    {inv.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tax' && (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {sbiData.pendingTaxDocuments.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <p className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                    {doc.documentNumber}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {doc.counterparty} · {doc.taxPeriod}
                  </p>
                </div>
                <span
                  className={`font-semibold ${
                    doc.status === 'Overdue'
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'distribution' && (
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {sbiData.distributions.map((dist) => (
              <div key={dist.id} className="flex items-center justify-between py-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <div>
                    <p className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {dist.batchCode} ({dist.documentCount} docs)
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">{dist.department}</p>
                  </div>
                </div>
                <span className="font-medium text-sky-600 dark:text-sky-400">{dist.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
