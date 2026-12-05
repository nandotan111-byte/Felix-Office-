import type { SbiIntegrationData } from '../types';

/**
 * SBI Integration Service Layer
 * ---------------------------------------------------------------------------
 * Designed as an isolated service layer for connecting:
 *   1. SBI Invoice & Tax Desk
 *   2. Receiving Invoice & Distribution System
 *
 * Currently returns clearly-labeled DEMO DATA.
 * To connect live production APIs later:
 *   - Pass configured base URLs (`sbiInvoiceTaxUrl`, `receivingInvoiceUrl`)
 *   - Replace `getDemoIntegrationData()` with authenticated `fetch()` calls
 *     to your backend proxy or internal LAN API endpoints.
 */

function getDemoIntegrationData(): SbiIntegrationData {
  return {
    isDemoData: true,
    sourceLabel: 'DEMO DATA',
    lastSyncedAt: new Date().toISOString(),
    pendingInvoices: [
      {
        id: 'inv-demo-1',
        invoiceNumber: 'INV/SBI/2026/1204',
        vendorName: 'PT Nusantara Logistik',
        amountLabel: 'Rp 24.500.000',
        dueDate: '2026-12-06',
        status: 'Pending Review',
        assignedTo: 'Felix',
      },
      {
        id: 'inv-demo-2',
        invoiceNumber: 'INV/SBI/2026/1209',
        vendorName: 'CV Jaya Abadi',
        amountLabel: 'Rp 11.850.000',
        dueDate: '2026-12-07',
        status: 'Awaiting Tax Match',
        assignedTo: 'Felix',
      },
      {
        id: 'inv-demo-3',
        invoiceNumber: 'INV/SBI/2026/1192',
        vendorName: 'PT Pelita Samudera',
        amountLabel: 'Rp 48.200.000',
        dueDate: '2026-12-03',
        status: 'Overdue',
        assignedTo: 'Felix',
      },
      {
        id: 'inv-demo-4',
        invoiceNumber: 'INV/SBI/2026/1211',
        vendorName: 'PT Sinar Berlian Cargo',
        amountLabel: 'Rp 16.400.000',
        dueDate: '2026-12-08',
        status: 'Pending Review',
        assignedTo: 'Felix',
      },
      {
        id: 'inv-demo-5',
        invoiceNumber: 'INV/SBI/2026/1214',
        vendorName: 'UD Makmur Sentosa',
        amountLabel: 'Rp 7.900.000',
        dueDate: '2026-12-09',
        status: 'Verified',
        assignedTo: 'Felix',
      },
    ],
    pendingTaxDocuments: [
      {
        id: 'tax-demo-1',
        documentNumber: 'FP-010.26.8841201',
        taxPeriod: 'December 2026',
        counterparty: 'PT Nusantara Logistik',
        status: 'Pending Approval',
        dueDate: '2026-12-10',
      },
      {
        id: 'tax-demo-2',
        documentNumber: 'FP-010.26.8841189',
        taxPeriod: 'November 2026',
        counterparty: 'PT Pelita Samudera',
        status: 'Overdue',
        dueDate: '2026-12-04',
      },
    ],
    assignedInvoices: [
      {
        id: 'inv-demo-1',
        invoiceNumber: 'INV/SBI/2026/1204',
        vendorName: 'PT Nusantara Logistik',
        amountLabel: 'Rp 24.500.000',
        dueDate: '2026-12-06',
        status: 'Pending Review',
        assignedTo: 'Felix',
      },
      {
        id: 'inv-demo-2',
        invoiceNumber: 'INV/SBI/2026/1209',
        vendorName: 'CV Jaya Abadi',
        amountLabel: 'Rp 11.850.000',
        dueDate: '2026-12-07',
        status: 'Awaiting Tax Match',
        assignedTo: 'Felix',
      },
      {
        id: 'inv-demo-3',
        invoiceNumber: 'INV/SBI/2026/1192',
        vendorName: 'PT Pelita Samudera',
        amountLabel: 'Rp 48.200.000',
        dueDate: '2026-12-03',
        status: 'Overdue',
        assignedTo: 'Felix',
      },
    ],
    distributions: [
      {
        id: 'dist-demo-1',
        batchCode: 'DIST-2026-12A',
        department: 'Finance & Tax',
        documentCount: 8,
        status: 'Ready to Distribute',
        updatedAt: '08:30',
      },
      {
        id: 'dist-demo-2',
        batchCode: 'DIST-2026-12B',
        department: 'Warehouse Receiving',
        documentCount: 4,
        status: 'In Transit',
        updatedAt: '09:15',
      },
    ],
    approvalsWaiting: [
      {
        id: 'appr-demo-1',
        referenceCode: 'APR-SBI-091',
        subject: 'Invoice Batch #1204 Sign-Off',
        requestedBy: 'Accounting Desk',
        waitingSince: 'Today, 08:10',
        urgency: 'high',
      },
    ],
  };
}

export const sbiIntegrationService = {
  /**
   * Fetches combined summary from SBI Invoice & Tax Desk and Receiving System.
   * Currently serves DEMO DATA until live API endpoints are connected.
   */
  async fetchIntegrationSummary(_config: {
    sbiInvoiceTaxUrl?: string;
    receivingInvoiceUrl?: string;
  }): Promise<SbiIntegrationData> {
    // Future integration hook:
    // if (_config.sbiInvoiceTaxUrl) {
    //   const res = await fetch(`${_config.sbiInvoiceTaxUrl}/api/summary`);
    //   ...
    // }
    return getDemoIntegrationData();
  },
};
