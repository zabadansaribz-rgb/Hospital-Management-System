import React, { useState } from 'react';
import {
  Invoice,
  InvoiceLineItem,
  InvoiceStatus,
  PatientRecord,
  PaymentMethod,
  PrescriptionRecord,
  TenantBranch,
} from '../types/clinical';
import { SERVICE_CATALOG } from '../data/initialData';
import {
  formatINR,
  getInvoiceNetPayable,
  getInvoiceSubtotal,
} from '../utils/formatters';

interface CreateInvoiceModalProps {
  open: boolean;
  onClose: () => void;
  activeTenant: TenantBranch;
  patients: PatientRecord[];
  onCreateInvoice: (payload: {
    patientName: string;
    mrn: string;
    department: string;
    status: InvoiceStatus;
    paymentMethod: PaymentMethod;
    insuranceClaimRef?: string;
    lineItems: InvoiceLineItem[];
  }) => void;
}

export const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({
  open,
  onClose,
  activeTenant,
  patients,
  onCreateInvoice,
}) => {
  const [patientMode, setPatientMode] = useState<'existing' | 'new'>('existing');
  const [selectedMrn, setSelectedMrn] = useState(patients[0]?.mrn || '');
  const [customName, setCustomName] = useState('');
  const [customMrn, setCustomMrn] = useState(`MRN-${88450 + Math.floor(Math.random() * 500)}`);
  const [department, setDepartment] = useState('Cardiology OPD');
  const [status, setStatus] = useState<'pending' | 'insurance'>('pending');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI / QR');
  const [insuranceRef, setInsuranceRef] = useState('');
  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: `item-${Date.now()}`,
      description: 'Cardiology OPD Consultation',
      qty: 1,
      unitPrice: 900,
    },
  ]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);

  const handleAddRow = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${prev.length}`,
        description: SERVICE_CATALOG[3].label,
        qty: 1,
        unitPrice: SERVICE_CATALOG[3].price,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenPatient = patients.find((p) => p.mrn === selectedMrn);
    const patientName = patientMode === 'existing' ? chosenPatient?.name || 'Patient' : customName.trim();
    const mrn = patientMode === 'existing' ? chosenPatient?.mrn || 'MRN-00000' : customMrn.trim();
    if (!patientName || items.length === 0) return;

    onCreateInvoice({
      patientName,
      mrn,
      department,
      status,
      paymentMethod: status === 'insurance' ? 'Insurance' : paymentMethod,
      insuranceClaimRef: status === 'insurance' ? insuranceRef.trim() || 'TPA Pre-Auth Pending' : undefined,
      lineItems: items,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-inv-title"
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl flex flex-col">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h2 id="create-inv-title" className="font-headline text-headline-md text-light-on-surface">
              Create New Invoice
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {activeTenant.name} · Tax-exempt clinical billing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPatientMode('existing')}
              className={`px-3 py-1.5 rounded font-label text-label-md ${
                patientMode === 'existing'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant'
              }`}
            >
              Registered Patient
            </button>
            <button
              type="button"
              onClick={() => setPatientMode('new')}
              className={`px-3 py-1.5 rounded font-label text-label-md ${
                patientMode === 'new'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low text-light-on-surface-variant'
              }`}
            >
              Walk-in / New MRN
            </button>
          </div>

          {patientMode === 'existing' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Patient &amp; MRN
                </span>
                <select
                  value={selectedMrn}
                  onChange={(e) => setSelectedMrn(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {patients.map((p) => (
                    <option key={p.mrn} value={p.mrn}>
                      {p.name} ({p.mrn})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Department
                </span>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Patient Full Name
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunita Deshpande"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  MRN Number
                </span>
                <input
                  type="text"
                  required
                  value={customMrn}
                  onChange={(e) => setCustomMrn(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Department
                </span>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Billing Type
              </span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'pending' | 'insurance')}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="pending">Standard OPD / Lab (Pending Settlement)</option>
                <option value="insurance">Insurance Pre-Auth Claim</option>
              </select>
            </label>

            {status === 'insurance' ? (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Insurance Pre-Auth Reference
                </span>
                <input
                  type="text"
                  placeholder="e.g. HDFC Ergo #TPA-7721"
                  value={insuranceRef}
                  onChange={(e) => setInsuranceRef(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
            ) : (
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Preferred Payment Mode
                </span>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  <option value="UPI / QR">UPI / QR</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                </select>
              </label>
            )}
          </div>

          {/* Line items */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Itemized Services
              </span>
              <button
                type="button"
                onClick={handleAddRow}
                className="font-label text-label-md text-light-primary hover:underline"
              >
                + Add Line Item
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-2 items-center bg-light-surface-container-low p-2 rounded"
                >
                  <div className="col-span-6">
                    <select
                      value={
                        SERVICE_CATALOG.some((s) => s.label === item.description)
                          ? item.description
                          : '__custom'
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        const match = SERVICE_CATALOG.find((s) => s.label === val);
                        setItems((prev) =>
                          prev.map((row, i) =>
                            i === idx
                              ? {
                                  ...row,
                                  description: val === '__custom' ? row.description : val,
                                  unitPrice: match ? match.price : row.unitPrice,
                                }
                              : row
                          )
                        );
                      }}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 text-body-sm text-light-on-surface"
                    >
                      {SERVICE_CATALOG.map((svc) => (
                        <option key={svc.label} value={svc.label}>
                          {svc.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <input
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e) => {
                        const qty = Number(e.target.value) || 1;
                        setItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, qty } : row))
                        );
                      }}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 text-body-sm tabular-nums"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min={1}
                      value={item.unitPrice}
                      onChange={(e) => {
                        const unitPrice = Number(e.target.value) || 0;
                        setItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, unitPrice } : row))
                        );
                      }}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1.5 text-body-sm tabular-nums"
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={items.length === 1}
                      onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove item"
                      className="text-light-on-surface-variant hover:text-light-error disabled:opacity-30"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-gutter-md border-t border-light-outline-variant">
            <div className="flex flex-col">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Total Invoice Amount
              </span>
              <span className="font-headline text-headline-md text-light-primary tabular-nums">
                {formatINR(subtotal)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                Generate Invoice
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

interface PaymentLinkModalProps {
  open: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onDispatched: (channel: string) => void;
}

export const PaymentLinkModal: React.FC<PaymentLinkModalProps> = ({
  open,
  onClose,
  invoice,
  onDispatched,
}) => {
  const [copied, setCopied] = useState(false);
  const [channel, setChannel] = useState<'WhatsApp & SMS' | 'Patient Portal' | 'Email'>('WhatsApp & SMS');
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  if (!open || !invoice) return null;

  const cleanId = invoice.id.replace('#', '');
  const paymentUrl = `https://pay.arnavhospital.org/settle/${cleanId}`;
  const amount = getInvoiceNetPayable(invoice);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(paymentUrl);
    } catch {
      // Clipboard fallback ignored cleanly
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    setSentMessage(`Payment link for ${formatINR(amount)} dispatched via ${channel}.`);
    onDispatched(channel);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pay-link-title"
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h2 id="pay-link-title" className="font-title text-title-lg text-light-on-surface">
              Send Payment Link
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {invoice.id} · {invoice.patientName} ({formatINR(amount)})
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSentMessage(null);
              onClose();
            }}
            aria-label="Close payment link dialog"
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          {/* Deterministic SVG QR Code representation */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex items-center gap-4">
            <svg
              viewBox="0 0 64 64"
              className="w-20 h-20 shrink-0 bg-white p-1.5 rounded border border-light-outline-variant"
              aria-label="UPI Payment QR"
            >
              <rect x="4" y="4" width="18" height="18" fill="#005C55" />
              <rect x="8" y="8" width="10" height="10" fill="#FFFFFF" />
              <rect x="11" y="11" width="4" height="4" fill="#005C55" />
              <rect x="42" y="4" width="18" height="18" fill="#005C55" />
              <rect x="46" y="8" width="10" height="10" fill="#FFFFFF" />
              <rect x="49" y="11" width="4" height="4" fill="#005C55" />
              <rect x="4" y="42" width="18" height="18" fill="#005C55" />
              <rect x="8" y="46" width="10" height="10" fill="#FFFFFF" />
              <rect x="11" y="49" width="4" height="4" fill="#005C55" />
              <rect x="28" y="8" width="6" height="6" fill="#181C1C" />
              <rect x="28" y="20" width="8" height="6" fill="#181C1C" />
              <rect x="28" y="32" width="10" height="6" fill="#181C1C" />
              <rect x="42" y="28" width="6" height="10" fill="#181C1C" />
              <rect x="52" y="32" width="8" height="8" fill="#181C1C" />
              <rect x="28" y="46" width="8" height="12" fill="#181C1C" />
              <rect x="42" y="44" width="16" height="6" fill="#181C1C" />
              <rect x="46" y="54" width="12" height="6" fill="#181C1C" />
            </svg>
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-md text-light-on-surface">
                UPI &amp; Card Checkout Link
              </span>
              <span className="font-mono text-mono-sm text-light-primary break-all">
                {paymentUrl}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="self-start mt-1 font-label text-label-md text-light-primary hover:underline"
              >
                {copied ? 'Copied to clipboard' : 'Copy Payment URL'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Dispatch Channel
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['WhatsApp & SMS', 'Patient Portal', 'Email'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setChannel(opt)}
                  className={`px-2 py-2 rounded text-label-md border ${
                    channel === opt
                      ? 'border-2 border-light-primary text-light-primary bg-light-secondary-container/20'
                      : 'border-light-outline-variant text-light-on-surface bg-light-surface-container-lowest'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {sentMessage && (
            <div className="bg-success-container text-on-success-container rounded p-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span className="font-label text-label-md">{sentMessage}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => {
                setSentMessage(null);
                onClose();
              }}
              className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleSend}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Send Link Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface PrintReceiptModalProps {
  open: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  tenant: TenantBranch;
}

export const PrintReceiptModal: React.FC<PrintReceiptModalProps> = ({
  open,
  onClose,
  invoice,
  tenant,
}) => {
  if (!open || !invoice) return null;

  const subtotal = getInvoiceSubtotal(invoice);
  const net = getInvoiceNetPayable(invoice);

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-xl shadow-xl overflow-hidden">
        <div className="no-print px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-low">
          <h2 id="receipt-modal-title" className="font-title text-title-lg text-light-on-surface">
            Hospital Receipt Preview
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt preview"
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-start justify-between border-b border-light-outline-variant pb-3">
            <div>
              <h3 className="font-headline text-headline-md text-light-primary">
                {tenant.name}
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {tenant.code} · {tenant.city} · GST Exempt Medical Services
              </p>
            </div>
            <div className="text-right">
              <div className="font-mono text-mono-sm text-light-on-surface">{invoice.id}</div>
              <div className="font-body text-body-sm text-light-on-surface-variant">
                {invoice.issuedDate}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-body-sm bg-light-surface-container-low p-3 rounded">
            <div>
              <span className="text-light-on-surface-variant">Patient: </span>
              <span className="font-label text-light-on-surface">{invoice.patientName}</span>
            </div>
            <div>
              <span className="text-light-on-surface-variant">MRN: </span>
              <span className="font-mono text-light-on-surface">{invoice.mrn}</span>
            </div>
            <div>
              <span className="text-light-on-surface-variant">Department: </span>
              <span className="font-label text-light-on-surface">{invoice.department}</span>
            </div>
            <div>
              <span className="text-light-on-surface-variant">Status: </span>
              <span className="font-label text-light-on-surface">
                {invoice.status === 'paid'
                  ? `Paid (${invoice.paidVia || invoice.paymentMethod})`
                  : invoice.status === 'insurance'
                  ? 'Insurance Pre-Auth'
                  : 'Pending Settlement'}
              </span>
            </div>
          </div>

          <table className="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                <th className="py-2 font-label">Item</th>
                <th className="py-2 font-label text-right">Qty</th>
                <th className="py-2 font-label text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {invoice.lineItems.map((item) => (
                <tr key={item.id}>
                  <td className="py-2 text-light-on-surface">{item.description}</td>
                  <td className="py-2 text-right tabular-nums">{item.qty}</td>
                  <td className="py-2 text-right font-label tabular-nums">
                    {formatINR(item.qty * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-1 text-body-sm">
            <div className="flex justify-between">
              <span className="text-light-on-surface-variant">Subtotal</span>
              <span className="tabular-nums">{formatINR(subtotal)}</span>
            </div>
            {invoice.waiverAmount > 0 && (
              <div className="flex justify-between text-success">
                <span>Waiver / Discount</span>
                <span className="tabular-nums">−{formatINR(invoice.waiverAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-title text-title-md text-light-on-surface pt-1">
              <span>Net Payable</span>
              <span className="text-light-primary tabular-nums">{formatINR(net)}</span>
            </div>
          </div>

          <div className="no-print flex items-center justify-end gap-2 pt-3 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              Print Official Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface DictateRxModalProps {
  open: boolean;
  onClose: () => void;
  patients: PatientRecord[];
  onSavePrescription: (rx: Omit<PrescriptionRecord, 'id' | 'issuedAt'>, addBillingCharge: boolean) => void;
}

export const DictateRxModal: React.FC<DictateRxModalProps> = ({
  open,
  onClose,
  patients,
  onSavePrescription,
}) => {
  const [selectedMrn, setSelectedMrn] = useState(patients[0]?.mrn || '');
  const [diagnosis, setDiagnosis] = useState('Hypertension & Dyslipidemia Follow-Up');
  const [notes, setNotes] = useState(
    'Tab Rosuvastatin 10mg HS for 30 days, Tab Telmisartan 40mg OD morning, repeat Lipid Profile in 4 weeks.'
  );
  const [listening, setListening] = useState(false);
  const [addBillingCharge, setAddBillingCharge] = useState(true);

  if (!open) return null;

  const handleVoiceDictation = () => {
    const SpeechRec =
      (window as unknown as { webkitSpeechRecognition?: new () => unknown; SpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setNotes((prev) => `${prev} Advise 12-lead ECG & fasting lipid review.`);
      return;
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition: any = new SpeechRec();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      setListening(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setNotes((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
        setListening(false);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.mrn === selectedMrn) || patients[0];
    if (!patient) return;

    onSavePrescription(
      {
        patientName: patient.name,
        mrn: patient.mrn,
        doctor: 'Dr. Ananya Deshmukh',
        diagnosis: diagnosis.trim() || 'OPD Clinical Consultation',
        medications: [
          {
            name: notes.split(',')[0]?.trim() || 'Prescribed Regimen',
            dosage: 'As directed in clinical note',
            duration: '30 days',
          },
        ],
      },
      addBillingCharge
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-on-surface/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dictate-rx-title"
    >
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md w-full max-w-lg shadow-xl overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <div>
            <h2 id="dictate-rx-title" className="font-headline text-headline-md text-light-on-surface">
              Dictate Clinical Rx
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Dr. Ananya Deshmukh · Digital prescription &amp; OPD billing sync
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Dictate Rx modal"
            className="w-8 h-8 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-gutter-lg flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Select Patient
            </span>
            <select
              value={selectedMrn}
              onChange={(e) => setSelectedMrn(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            >
              {patients.map((p) => (
                <option key={p.mrn} value={p.mrn}>
                  {p.name} ({p.mrn})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Primary Diagnosis
            </span>
            <input
              type="text"
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </label>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Clinical Medication &amp; Orders
              </span>
              <button
                type="button"
                onClick={handleVoiceDictation}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-label text-label-md ${
                  listening
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-light-secondary-container text-light-on-secondary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">mic</span>
                {listening ? 'Listening...' : 'Voice Capture'}
              </button>
            </div>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={addBillingCharge}
              onChange={(e) => setAddBillingCharge(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span className="font-body text-body-sm text-light-on-surface">
              Post Digital Rx &amp; Consultation Fee (₹900) to patient&apos;s billing ledger
            </span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Sign &amp; Issue Rx
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
