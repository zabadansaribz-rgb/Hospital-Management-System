import { Invoice } from '../types/clinical';

export function formatINR(amount: number): string {
  return `₹${Math.max(0, Math.round(amount)).toLocaleString('en-IN')}`;
}

export function getInvoiceSubtotal(invoice: Invoice): number {
  return invoice.lineItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
}

export function getInvoiceNetPayable(invoice: Invoice): number {
  const subtotal = getInvoiceSubtotal(invoice);
  return Math.max(0, subtotal - (invoice.waiverAmount || 0));
}
