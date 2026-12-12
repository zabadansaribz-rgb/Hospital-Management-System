import React, { useState } from 'react';
import {
  Invoice,
  InvoiceFilter,
  PaymentMethod,
  TenantBranch,
} from '../types/clinical';
import {
  formatINR,
  getInvoiceNetPayable,
  getInvoiceSubtotal,
} from '../utils/formatters';
import { SERVICE_CATALOG } from '../data/initialData';

interface BillingWorkspaceProps {
  activeTenant: TenantBranch;
  tenantInvoices: Invoice[];
  filteredInvoices: Invoice[];
  selectedInvoice: Invoice | null;
  filter: InvoiceFilter;
  onFilterChange: (filter: InvoiceFilter) => void;
  onSelectInvoice: (invoiceId: string) => void;
  onChangePaymentMethod: (invoiceId: string, method: PaymentMethod) => void;
  onSettleInvoice: (invoiceId: string) => void;
  onOpenCreateModal: () => void;
  onOpenPaymentLinkModal: () => void;
  onOpenPrintModal: () => void;
  onAddLineItem: (invoiceId: string, description: string, qty: number, unitPrice: number) => void;
  onApplyWaiver: (invoiceId: string, amount: number, reason: string) => void;
  onResetSearchAndFilter: () => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['UPI / QR', 'Card', 'Cash', 'Insurance'];

export const BillingWorkspace: React.FC<BillingWorkspaceProps> = ({
  activeTenant,
  tenantInvoices,
  filteredInvoices,
  selectedInvoice,
  filter,
  onFilterChange,
  onSelectInvoice,
  onChangePaymentMethod,
  onSettleInvoice,
  onOpenCreateModal,
  onOpenPaymentLinkModal,
  onOpenPrintModal,
  onAddLineItem,
  onApplyWaiver,
  onResetSearchAndFilter,
}) => {
  const [addingLine, setAddingLine] = useState(false);
  const [newItemDesc, setNewItemDesc] = useState(SERVICE_CATALOG[0].label);
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemPrice, setNewItemPrice] = useState(SERVICE_CATALOG[0].price);

  const [waiverMode, setWaiverMode] = useState(false);
  const [waiverInput, setWaiverInput] = useState('');
  const [waiverReasonInput, setWaiverReasonInput] = useState('Senior citizen / OPD courtesy adjustment');

  // Dynamic metrics rooted in tenant baseline + live tenantInvoices
  const paidInvoices = tenantInvoices.filter((inv) => inv.status === 'paid');
  const pendingInvoices = tenantInvoices.filter((inv) => inv.status === 'pending');
  const insuranceInvoices = tenantInvoices.filter((inv) => inv.status === 'insurance');

  const todayCollections =
    activeTenant.baseCollections +
    paidInvoices.reduce((sum, inv) => sum + getInvoiceNetPayable(inv), 0);
  const todayCollectionsCount = activeTenant.baseCollectionsCount + paidInvoices.length;

  const pendingAmount =
    activeTenant.basePendingAmount +
    pendingInvoices.reduce((sum, inv) => sum + getInvoiceNetPayable(inv), 0);
  const pendingCount = activeTenant.basePendingCount + pendingInvoices.length;

  const insuranceAmount =
    activeTenant.baseInsuranceAmount +
    insuranceInvoices.reduce((sum, inv) => sum + getInvoiceNetPayable(inv), 0);
  const insuranceCount = activeTenant.baseInsuranceCount + insuranceInvoices.length;

  const addedWaivers = tenantInvoices.filter((inv) => inv.waiverAmount > 0);
  const waiversAmount =
    activeTenant.baseWaiversAmount +
    addedWaivers.reduce((sum, inv) => sum + inv.waiverAmount, 0);
  const waiversCount = activeTenant.baseWaiversCount + addedWaivers.length;

  const handleConfirmAddLine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice || !newItemDesc.trim() || newItemPrice <= 0 || newItemQty <= 0) return;
    onAddLineItem(selectedInvoice.id, newItemDesc.trim(), newItemQty, newItemPrice);
    setAddingLine(false);
  };

  const handleConfirmWaiver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    const parsed = Number(waiverInput);
    if (Number.isNaN(parsed) || parsed < 0) return;
    const maxAllowed = getInvoiceSubtotal(selectedInvoice);
    onApplyWaiver(selectedInvoice.id, Math.min(parsed, maxAllowed), waiverReasonInput.trim() || 'Billing adjustment');
    setWaiverMode(false);
    setWaiverInput('');
  };

  const getCardStatusBadge = (inv: Invoice) => {
    if (inv.status === 'pending') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container text-label-md">
          Pending
        </span>
      );
    }
    if (inv.status === 'insurance') {
      return (
        <span className="px-2 py-0.5 rounded-full bg-info-container text-on-info-container text-label-md">
          Insurance
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full bg-success-container text-on-success-container text-label-md">
        Paid ({inv.paidVia || (inv.paymentMethod === 'UPI / QR' ? 'UPI' : inv.paymentMethod)})
      </span>
    );
  };

  const getDetailStatusBadge = (inv: Invoice) => {
    if (inv.status === 'pending') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-label-md">
          Pending Settlement
        </span>
      );
    }
    if (inv.status === 'insurance') {
      return (
        <span className="px-2.5 py-0.5 rounded-full bg-info-container text-on-info-container text-label-md">
          Insurance Pre-Auth
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-md">
        Paid
      </span>
    );
  };

  return (
    <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">
      {/* Page Heading & Primary Action */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Billing &amp; Invoice System
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {activeTenant.name} • OPD consultations, pathology charges, and insurance settlement
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add_card
            </span>
            <span className="font-label text-label-lg">Create Invoice</span>
          </button>
        </div>

        {/* 4-Column Billing Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch">
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Today&apos;s Collections
              </span>
              <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
                payments
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(todayCollections)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {todayCollectionsCount} invoices settled
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Pending Payments
              </span>
              <span className="material-symbols-outlined text-[18px] text-warning" aria-hidden="true">
                pending_actions
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(pendingAmount)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {pendingCount} OPD / Lab bills
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Insurance Claims
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-light-primary"
                aria-hidden="true"
              >
                health_and_safety
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(insuranceAmount)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {insuranceCount} pre-auths active
              </span>
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Waivers &amp; Refunds
              </span>
              <span
                className="material-symbols-outlined text-[18px] text-light-on-surface-variant"
                aria-hidden="true"
              >
                assignment_return
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {formatINR(waiversAmount)}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {waiversCount} {waiversCount === 1 ? 'adjustment' : 'adjustments'} today
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* Split Workspace: Invoice Ledger (5 cols) + Invoice Breakdown & Payment (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Pane: Invoice Ledger */}
        <section className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface">Recent Invoices</h2>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {filteredInvoices.length} Listed
            </span>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter invoices">
            <button
              type="button"
              onClick={() => onFilterChange('all')}
              className={`px-2.5 py-1 rounded-full transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                filter === 'all'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
              }`}
            >
              <span className="font-label text-label-md">All ({tenantInvoices.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onFilterChange('pending')}
              className={`px-2.5 py-1 rounded-full transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                filter === 'pending'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
              }`}
            >
              <span className="font-label text-label-md">Pending</span>
            </button>
            <button
              type="button"
              onClick={() => onFilterChange('paid')}
              className={`px-2.5 py-1 rounded-full transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                filter === 'paid'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container'
              }`}
            >
              <span className="font-label text-label-md">Paid</span>
            </button>
          </div>

          {/* Invoice List */}
          <div className="flex flex-col gap-gutter-sm">
            {filteredInvoices.length === 0 ? (
              <div className="border border-dashed border-light-outline-variant rounded-md p-6 text-center flex flex-col items-center gap-2">
                <span
                  className="material-symbols-outlined text-[28px] text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  receipt_long
                </span>
                <p className="font-title text-title-md text-light-on-surface">
                  No matching invoices
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Adjust your search query or status filter to view invoices for {activeTenant.name}.
                </p>
                <button
                  type="button"
                  onClick={onResetSearchAndFilter}
                  className="mt-1 px-3 py-1.5 rounded bg-light-surface-container-low text-light-primary font-label text-label-md hover:bg-light-surface-container"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredInvoices.map((inv) => {
                const isSelected = selectedInvoice?.id === inv.id;
                const netPayable = getInvoiceNetPayable(inv);
                return (
                  <div
                    key={inv.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      onSelectInvoice(inv.id);
                      setAddingLine(false);
                      setWaiverMode(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectInvoice(inv.id);
                        setAddingLine(false);
                        setWaiverMode(false);
                      }
                    }}
                    className={`rounded-md p-3 flex flex-col gap-1.5 cursor-pointer transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                      isSelected
                        ? 'bg-light-secondary-container/40 border-2 border-light-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {inv.patientName}
                      </h3>
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          isSelected ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {inv.id}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {inv.summary}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      {getCardStatusBadge(inv)}
                      <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                        {formatINR(netPayable)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Pane: Invoice Breakdown & Settlement */}
        <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg">
          {!selectedInvoice ? (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <span
                className="material-symbols-outlined text-[36px] text-light-on-surface-variant"
                aria-hidden="true"
              >
                description
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Select an invoice to inspect breakdown
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Choose an invoice from the ledger or create a new itemized OPD / lab invoice to collect settlement.
              </p>
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Create New Invoice
              </button>
            </div>
          ) : (
            <>
              {/* Invoice Header */}
              <div className="flex flex-wrap items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-headline text-headline-md text-light-on-surface tabular-nums">
                      {selectedInvoice.id}
                    </h2>
                    {getDetailStatusBadge(selectedInvoice)}
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Patient: {selectedInvoice.patientName} ({selectedInvoice.mrn}) •{' '}
                    {activeTenant.name}
                    {selectedInvoice.insuranceClaimRef
                      ? ` • ${selectedInvoice.insuranceClaimRef}`
                      : ''}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Issued: {selectedInvoice.issuedDate}
                  </span>
                  {selectedInvoice.status !== 'paid' && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingLine((prev) => !prev);
                          setWaiverMode(false);
                        }}
                        className="font-label text-label-md text-light-primary hover:underline"
                      >
                        {addingLine ? 'Close Charge Form' : '+ Add Charge'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWaiverMode((prev) => !prev);
                          setAddingLine(false);
                          setWaiverInput(String(selectedInvoice.waiverAmount || ''));
                        }}
                        className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary hover:underline"
                      >
                        {waiverMode ? 'Cancel Waiver' : 'Apply Waiver'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Optional Add Line Item Form */}
              {addingLine && selectedInvoice.status !== 'paid' && (
                <form
                  onSubmit={handleConfirmAddLine}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
                >
                  <div className="sm:col-span-6 flex flex-col gap-1">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      Service / Procedure
                    </label>
                    <select
                      value={newItemDesc}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewItemDesc(val);
                        const match = SERVICE_CATALOG.find((s) => s.label === val);
                        if (match) setNewItemPrice(match.price);
                      }}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      {SERVICE_CATALOG.map((svc) => (
                        <option key={svc.label} value={svc.label}>
                          {svc.label} ({formatINR(svc.price)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 flex flex-col gap-1">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={newItemQty}
                      onChange={(e) => setNewItemQty(Number(e.target.value) || 1)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2 flex flex-col gap-1">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={newItemPrice}
                      onChange={(e) => setNewItemPrice(Number(e.target.value) || 0)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                    >
                      Add
                    </button>
                  </div>
                </form>
              )}

              {/* Optional Waiver Form */}
              {waiverMode && selectedInvoice.status !== 'paid' && (
                <form
                  onSubmit={handleConfirmWaiver}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end"
                >
                  <div className="sm:col-span-4 flex flex-col gap-1">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      Waiver Amount (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={getInvoiceSubtotal(selectedInvoice)}
                      placeholder="e.g. 300"
                      value={waiverInput}
                      onChange={(e) => setWaiverInput(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-6 flex flex-col gap-1">
                    <label className="font-label text-label-sm text-light-on-surface-variant">
                      Adjustment Reason
                    </label>
                    <input
                      type="text"
                      value={waiverReasonInput}
                      onChange={(e) => setWaiverReasonInput(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      className="w-full px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                    >
                      Apply
                    </button>
                  </div>
                </form>
              )}

              {/* Itemized Services Table */}
              <div className="overflow-x-auto border border-light-outline-variant rounded-md">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">
                        Service / Line Item
                      </th>
                      <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">
                        Qty
                      </th>
                      <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">
                        Unit Price
                      </th>
                      <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant">
                    {selectedInvoice.lineItems.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 font-label text-label-lg text-light-on-surface">
                          {item.description}
                        </td>
                        <td className="px-4 py-3 font-body text-body-md text-light-on-surface-variant tabular-nums">
                          {item.qty}
                        </td>
                        <td className="px-4 py-3 font-body text-body-md text-light-on-surface-variant tabular-nums">
                          {formatINR(item.unitPrice)}
                        </td>
                        <td className="px-4 py-3 font-label text-label-lg text-light-on-surface text-right tabular-nums">
                          {formatINR(item.qty * item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals & Payment Mode */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col gap-2">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Payment Method
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_METHODS.map((method) => {
                      const active = selectedInvoice.paymentMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => onChangePaymentMethod(selectedInvoice.id, method)}
                          className={`px-3 py-2 rounded text-label-md transition-colors duration-state-change whitespace-nowrap ${
                            active
                              ? 'border-2 border-light-primary bg-light-surface-container-lowest text-light-primary'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-light-surface-container-low rounded-md p-gutter-md flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      Subtotal
                    </span>
                    <span className="font-body text-body-md text-light-on-surface tabular-nums">
                      {formatINR(getInvoiceSubtotal(selectedInvoice))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      GST / Tax (Exempt Healthcare)
                    </span>
                    <span className="font-body text-body-md text-light-on-surface tabular-nums">
                      ₹0
                    </span>
                  </div>
                  {selectedInvoice.waiverAmount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        Waiver ({selectedInvoice.waiverReason || 'Adjustment'})
                      </span>
                      <span className="font-body text-body-md text-success tabular-nums">
                        −{formatINR(selectedInvoice.waiverAmount)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between">
                    <span className="font-title text-title-md text-light-on-surface">
                      Net Payable
                    </span>
                    <span className="font-headline text-headline-md text-light-primary tabular-nums">
                      {formatINR(getInvoiceNetPayable(selectedInvoice))}
                    </span>
                  </div>
                </div>
              </div>

              {/* Settlement Confirmation Banner */}
              {selectedInvoice.status === 'paid' && (
                <div className="bg-success-container text-on-success-container rounded p-3 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-label text-label-lg">
                    Payment collected &amp; receipt {selectedInvoice.id} dispatched to patient portal.
                  </span>
                </div>
              )}

              {/* Action Footer */}
              <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={onOpenPrintModal}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded text-light-primary hover:bg-light-secondary-container/40 transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    print
                  </span>
                  <span className="font-label text-label-lg">Print Receipt</span>
                </button>

                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={onOpenPaymentLinkModal}
                    className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
                  >
                    <span className="font-label text-label-lg">Send Payment Link</span>
                  </button>

                  {selectedInvoice.status !== 'paid' ? (
                    <button
                      type="button"
                      onClick={() => onSettleInvoice(selectedInvoice.id)}
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        payments
                      </span>
                      <span className="font-label text-label-lg">Collect &amp; Settle</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenPrintModal}
                      className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-success text-on-success hover:opacity-90 transition-opacity duration-state-change ease-state-change whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        verified
                      </span>
                      <span className="font-label text-label-lg">Settled · View Receipt</span>
                    </button>
                  )}
                </div>
              </footer>
            </>
          )}
        </section>
      </div>
    </main>
  );
};
