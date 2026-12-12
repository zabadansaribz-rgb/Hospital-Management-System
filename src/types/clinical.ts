export type NavModuleId =
  | 'doctor-workspace'
  | 'appointments'
  | 'patients'
  | 'prescriptions'
  | 'pathology'
  | 'billing'
  | 'inventory';

export type PaymentMethod = 'UPI / QR' | 'Card' | 'Cash' | 'Insurance';

export type InvoiceStatus = 'pending' | 'insurance' | 'paid';

export type InvoiceFilter = 'all' | 'pending' | 'paid';

export interface InvoiceLineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export interface Invoice {
  id: string;
  tenantId: string;
  patientName: string;
  mrn: string;
  summary: string;
  status: InvoiceStatus;
  paymentMethod: PaymentMethod;
  paidVia?: string;
  issuedDate: string;
  department: string;
  insuranceClaimRef?: string;
  waiverAmount: number;
  waiverReason?: string;
  taxExempt: boolean;
  lineItems: InvoiceLineItem[];
  settledAt?: string;
}

export interface TenantBranch {
  id: string;
  name: string;
  code: string;
  city: string;
  baseCollections: number;
  baseCollectionsCount: number;
  basePendingAmount: number;
  basePendingCount: number;
  baseInsuranceAmount: number;
  baseInsuranceCount: number;
  baseWaiversAmount: number;
  baseWaiversCount: number;
}

export interface ClinicalNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  type: 'info' | 'warning' | 'success';
  read: boolean;
}

export interface DoctorQueueItem {
  id: string;
  token: string;
  patientName: string;
  mrn: string;
  ageGender: string;
  chiefComplaint: string;
  vitals: string;
  slotTime: string;
  status: 'In Consultation' | 'Waiting' | 'Vitals Done';
}

export interface AppointmentItem {
  id: string;
  token: string;
  patientName: string;
  mrn: string;
  doctor: string;
  department: string;
  time: string;
  mode: 'Walk-in QR' | 'Scheduled OPD' | 'Follow-up';
  checkedIn: boolean;
}

export interface PatientRecord {
  mrn: string;
  name: string;
  age: number;
  gender: 'M' | 'F';
  phone: string;
  bloodGroup: string;
  lastVisit: string;
  primaryDoctor: string;
  insurancePlan?: string;
}

export interface PrescriptionRecord {
  id: string;
  patientName: string;
  mrn: string;
  doctor: string;
  diagnosis: string;
  medications: { name: string; dosage: string; duration: string }[];
  issuedAt: string;
  linkedInvoiceId?: string;
}

export interface PathologyOrder {
  id: string;
  labNumber: string;
  patientName: string;
  mrn: string;
  panelName: string;
  orderedBy: string;
  priority: 'STAT' | 'Routine';
  status: 'Sample Collected' | 'Processing' | 'Verified';
  chargeAmount: number;
  billed: boolean;
}

export interface InventoryItem {
  sku: string;
  name: string;
  category: 'Pharmaceutical' | 'Consumable' | 'Reagent';
  stock: number;
  reorderLevel: number;
  unit: string;
  unitPrice: number;
}
