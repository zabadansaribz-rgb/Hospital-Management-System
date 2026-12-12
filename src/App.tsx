import React, { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_DOCTOR_QUEUE,
  INITIAL_INVENTORY,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PATHOLOGY_ORDERS,
  INITIAL_PATIENTS,
  INITIAL_PRESCRIPTIONS,
  TENANT_BRANCHES,
} from './data/initialData';
import {
  AppointmentItem,
  ClinicalNotification,
  DoctorQueueItem,
  InventoryItem,
  Invoice,
  InvoiceFilter,
  InvoiceLineItem,
  InvoiceStatus,
  NavModuleId,
  PathologyOrder,
  PatientRecord,
  PaymentMethod,
  PrescriptionRecord,
} from './types/clinical';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { BillingWorkspace } from './components/BillingWorkspace';
import {
  CreateInvoiceModal,
  DictateRxModal,
  PaymentLinkModal,
  PrintReceiptModal,
} from './components/BillingModals';
import { ClinicalModules } from './components/ClinicalModules';
import { formatINR, getInvoiceNetPayable } from './utils/formatters';

const STORAGE_KEY = 'arnav_hospital_state_v1';

interface PersistedState {
  activeTenantId: string;
  invoices: Invoice[];
  notifications: ClinicalNotification[];
  doctorQueue: DoctorQueueItem[];
  appointments: AppointmentItem[];
  patients: PatientRecord[];
  prescriptions: PrescriptionRecord[];
  pathologyOrders: PathologyOrder[];
  inventory: InventoryItem[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.invoices && Array.isArray(parsed.invoices) && parsed.invoices.length > 0) {
        return {
          activeTenantId: parsed.activeTenantId || 'TH-04',
          invoices: parsed.invoices,
          notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
          doctorQueue: parsed.doctorQueue || INITIAL_DOCTOR_QUEUE,
          appointments: parsed.appointments || INITIAL_APPOINTMENTS,
          patients: parsed.patients || INITIAL_PATIENTS,
          prescriptions: parsed.prescriptions || INITIAL_PRESCRIPTIONS,
          pathologyOrders: parsed.pathologyOrders || INITIAL_PATHOLOGY_ORDERS,
          inventory: parsed.inventory || INITIAL_INVENTORY,
        };
      }
    }
  } catch {
    // Fallback to initial data
  }

  return {
    activeTenantId: 'TH-04',
    invoices: INITIAL_INVOICES,
    notifications: INITIAL_NOTIFICATIONS,
    doctorQueue: INITIAL_DOCTOR_QUEUE,
    appointments: INITIAL_APPOINTMENTS,
    patients: INITIAL_PATIENTS,
    prescriptions: INITIAL_PRESCRIPTIONS,
    pathologyOrders: INITIAL_PATHOLOGY_ORDERS,
    inventory: INITIAL_INVENTORY,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [activeNav, setActiveNav] = useState<NavModuleId>('billing');
  const [activeTenantId, setActiveTenantId] = useState<string>(initial.activeTenantId);
  const [invoices, setInvoices] = useState<Invoice[]>(initial.invoices);
  const [notifications, setNotifications] = useState<ClinicalNotification[]>(initial.notifications);
  const [doctorQueue, setDoctorQueue] = useState<DoctorQueueItem[]>(initial.doctorQueue);
  const [appointments, setAppointments] = useState<AppointmentItem[]>(initial.appointments);
  const [patients, setPatients] = useState<PatientRecord[]>(initial.patients);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>(initial.prescriptions);
  const [pathologyOrders, setPathologyOrders] = useState<PathologyOrder[]>(initial.pathologyOrders);
  const [inventory, setInventory] = useState<InventoryItem[]>(initial.inventory);

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<InvoiceFilter>('all');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string>('#INV-2026-441');
  const [opdLive, setOpdLive] = useState(true);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [paymentLinkOpen, setPaymentLinkOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [dictateRxOpen, setDictateRxOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        activeTenantId,
        invoices,
        notifications,
        doctorQueue,
        appointments,
        patients,
        prescriptions,
        pathologyOrders,
        inventory,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    activeTenantId,
    invoices,
    notifications,
    doctorQueue,
    appointments,
    patients,
    prescriptions,
    pathologyOrders,
    inventory,
  ]);

  const activeTenant = useMemo(
    () => TENANT_BRANCHES.find((t) => t.id === activeTenantId) || TENANT_BRANCHES[0],
    [activeTenantId]
  );

  const tenantInvoices = useMemo(
    () => invoices.filter((inv) => inv.tenantId === activeTenant.id),
    [invoices, activeTenant.id]
  );

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tenantInvoices.filter((inv) => {
      if (filter === 'pending' && inv.status === 'paid') return false;
      if (filter === 'paid' && inv.status !== 'paid') return false;
      if (!q) return true;
      return (
        inv.id.toLowerCase().includes(q) ||
        inv.patientName.toLowerCase().includes(q) ||
        inv.mrn.toLowerCase().includes(q) ||
        inv.summary.toLowerCase().includes(q) ||
        (inv.insuranceClaimRef || '').toLowerCase().includes(q)
      );
    });
  }, [tenantInvoices, filter, searchQuery]);

  const selectedInvoice = useMemo(() => {
    return (
      filteredInvoices.find((inv) => inv.id === selectedInvoiceId) ||
      tenantInvoices.find((inv) => inv.id === selectedInvoiceId) ||
      filteredInvoices[0] ||
      null
    );
  }, [filteredInvoices, tenantInvoices, selectedInvoiceId]);

  const pushNotification = (
    title: string,
    detail: string,
    type: ClinicalNotification['type'] = 'info'
  ) => {
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title,
        detail,
        time: 'Just now',
        type,
        read: false,
      },
      ...prev,
    ]);
  };

  const handleSelectTenant = (tenantId: string) => {
    setActiveTenantId(tenantId);
    setFilter('all');
    const firstInTenant = invoices.find((inv) => inv.tenantId === tenantId);
    if (firstInTenant) {
      setSelectedInvoiceId(firstInTenant.id);
    }
  };

  const handleChangePaymentMethod = (invoiceId: string, method: PaymentMethod) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, paymentMethod: method } : inv))
    );
  };

  const handleSettleInvoice = (invoiceId: string) => {
    const target = invoices.find((inv) => inv.id === invoiceId);
    if (!target || target.status === 'paid') return;

    const methodShort =
      target.paymentMethod === 'UPI / QR' ? 'UPI' : target.paymentMethod;

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'paid',
              paidVia: methodShort,
              settledAt: new Date().toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              }),
            }
          : inv
      )
    );

    pushNotification(
      `Settlement collected (${invoiceId})`,
      `${formatINR(getInvoiceNetPayable(target))} settled via ${methodShort} for ${target.patientName}.`,
      'success'
    );
  };

  const handleCreateInvoice = (payload: {
    patientName: string;
    mrn: string;
    department: string;
    status: InvoiceStatus;
    paymentMethod: PaymentMethod;
    insuranceClaimRef?: string;
    lineItems: InvoiceLineItem[];
  }) => {
    const nextNum = 443 + invoices.length;
    const newId = `#INV-2026-${nextNum}`;
    const summary =
      payload.lineItems.length === 1
        ? payload.lineItems[0].description
        : `${payload.lineItems[0].description} + ${payload.lineItems.length - 1} more`;

    const newInvoice: Invoice = {
      id: newId,
      tenantId: activeTenant.id,
      patientName: payload.patientName,
      mrn: payload.mrn,
      summary,
      status: payload.status,
      paymentMethod: payload.paymentMethod,
      issuedDate: 'Dec 12, 2026',
      department: payload.department,
      insuranceClaimRef: payload.insuranceClaimRef,
      waiverAmount: 0,
      taxExempt: true,
      lineItems: payload.lineItems,
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    setFilter('all');
    setSearchQuery('');
    setSelectedInvoiceId(newId);

    pushNotification(
      `New invoice created (${newId})`,
      `Issued ${formatINR(getInvoiceNetPayable(newInvoice))} bill for ${payload.patientName}.`,
      'info'
    );
  };

  const handleAddLineItem = (
    invoiceId: string,
    description: string,
    qty: number,
    unitPrice: number
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const updatedItems = [
          ...inv.lineItems,
          { id: `li-${Date.now()}`, description, qty, unitPrice },
        ];
        return {
          ...inv,
          lineItems: updatedItems,
          summary: `${inv.department} + ${updatedItems.length} items`,
        };
      })
    );
  };

  const handleApplyWaiver = (invoiceId: string, amount: number, reason: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, waiverAmount: amount, waiverReason: reason } : inv
      )
    );
    pushNotification(
      `Waiver applied to ${invoiceId}`,
      `${formatINR(amount)} adjustment recorded (${reason}).`,
      'info'
    );
  };

  const handleSavePrescription = (
    rx: Omit<PrescriptionRecord, 'id' | 'issuedAt'>,
    addBillingCharge: boolean
  ) => {
    const newRxId = `RX-2026-${882 + prescriptions.length}`;
    const newRx: PrescriptionRecord = {
      ...rx,
      id: newRxId,
      issuedAt: 'Dec 12, 2026 · Just now',
    };
    setPrescriptions((prev) => [newRx, ...prev]);

    if (addBillingCharge) {
      const existingPending = invoices.find(
        (inv) =>
          inv.tenantId === activeTenant.id &&
          inv.mrn === rx.mrn &&
          inv.status !== 'paid'
      );
      if (existingPending) {
        handleAddLineItem(
          existingPending.id,
          `Digital Rx & Cardiology Consultation (${newRxId})`,
          1,
          900
        );
        setSelectedInvoiceId(existingPending.id);
      } else {
        handleCreateInvoice({
          patientName: rx.patientName,
          mrn: rx.mrn,
          department: 'Cardiology OPD',
          status: 'pending',
          paymentMethod: 'UPI / QR',
          lineItems: [
            {
              id: `li-rx-${Date.now()}`,
              description: `Cardiology Consultation & Digital Rx (${newRxId})`,
              qty: 1,
              unitPrice: 900,
            },
          ],
        });
      }
    }

    pushNotification(
      `Digital Rx signed (${newRxId})`,
      `Prescription issued for ${rx.patientName} (${rx.mrn}).`,
      'success'
    );
  };

  const handleAdvanceQueueStatus = (id: string) => {
    setDoctorQueue((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus: DoctorQueueItem['status'] =
          item.status === 'Waiting'
            ? 'Vitals Done'
            : item.status === 'Vitals Done'
            ? 'In Consultation'
            : 'Waiting';
        return { ...item, status: nextStatus };
      })
    );
  };

  const handleToggleCheckIn = (id: string) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt.id === id ? { ...apt, checkedIn: !apt.checkedIn } : apt))
    );
  };

  const handleAddPatient = (patient: PatientRecord) => {
    setPatients((prev) => [patient, ...prev]);
    pushNotification(
      `Patient registered (${patient.mrn})`,
      `${patient.name} added to Arnav Hospital directory.`,
      'info'
    );
  };

  const handleAdvanceLabStatus = (id: string) => {
    setPathologyOrders((prev) =>
      prev.map((order) => {
        if (order.id !== id) return order;
        const nextStatus: PathologyOrder['status'] =
          order.status === 'Sample Collected'
            ? 'Processing'
            : order.status === 'Processing'
            ? 'Verified'
            : 'Verified';
        return { ...order, status: nextStatus };
      })
    );
  };

  const handleBillLabOrder = (order: PathologyOrder) => {
    setPathologyOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, billed: true } : o))
    );
    const existingPending = invoices.find(
      (inv) =>
        inv.tenantId === activeTenant.id &&
        inv.mrn === order.mrn &&
        inv.status !== 'paid'
    );
    if (existingPending) {
      handleAddLineItem(
        existingPending.id,
        `${order.panelName} (${order.labNumber})`,
        1,
        order.chargeAmount
      );
      setSelectedInvoiceId(existingPending.id);
    } else {
      handleCreateInvoice({
        patientName: order.patientName,
        mrn: order.mrn,
        department: 'Pathology Lab',
        status: 'pending',
        paymentMethod: 'UPI / QR',
        lineItems: [
          {
            id: `li-lab-${Date.now()}`,
            description: `${order.panelName} (${order.labNumber})`,
            qty: 1,
            unitPrice: order.chargeAmount,
          },
        ],
      });
    }
    setActiveNav('billing');
  };

  const handleRestockItem = (sku: string, delta: number) => {
    setInventory((prev) =>
      prev.map((item) => (item.sku === sku ? { ...item, stock: item.stock + delta } : item))
    );
  };

  const handleNavigateToBilling = (mrn?: string) => {
    setActiveNav('billing');
    if (mrn) {
      const match = tenantInvoices.find((inv) => inv.mrn === mrn);
      if (match) {
        setSelectedInvoiceId(match.id);
        setFilter('all');
        setSearchQuery('');
      } else {
        setSearchQuery(mrn);
      }
    }
  };

  const activeLabCount = pathologyOrders.filter((o) => o.status !== 'Verified').length;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        tenants={TENANT_BRANCHES}
        activeTenant={activeTenant}
        onSelectTenant={handleSelectTenant}
        doctorQueueCount={doctorQueue.length}
        pathologyAlertCount={activeLabCount}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onMarkRead={(id) =>
            setNotifications((prev) =>
              prev.map((n) => (n.id === id ? { ...n, read: true } : n))
            )
          }
          onOpenDictateRx={() => setDictateRxOpen(true)}
          opdLive={opdLive}
          onToggleOpdLive={() => setOpdLive((prev) => !prev)}
        />

        {activeNav === 'billing' ? (
          <BillingWorkspace
            activeTenant={activeTenant}
            tenantInvoices={tenantInvoices}
            filteredInvoices={filteredInvoices}
            selectedInvoice={selectedInvoice}
            filter={filter}
            onFilterChange={setFilter}
            onSelectInvoice={setSelectedInvoiceId}
            onChangePaymentMethod={handleChangePaymentMethod}
            onSettleInvoice={handleSettleInvoice}
            onOpenCreateModal={() => setCreateModalOpen(true)}
            onOpenPaymentLinkModal={() => setPaymentLinkOpen(true)}
            onOpenPrintModal={() => setPrintModalOpen(true)}
            onAddLineItem={handleAddLineItem}
            onApplyWaiver={handleApplyWaiver}
            onResetSearchAndFilter={() => {
              setFilter('all');
              setSearchQuery('');
            }}
          />
        ) : (
          <ClinicalModules
            moduleId={activeNav}
            activeTenant={activeTenant}
            searchQuery={searchQuery}
            doctorQueue={doctorQueue}
            onAdvanceQueueStatus={handleAdvanceQueueStatus}
            appointments={appointments}
            onToggleCheckIn={handleToggleCheckIn}
            patients={patients}
            onAddPatient={handleAddPatient}
            prescriptions={prescriptions}
            onOpenDictateRx={() => setDictateRxOpen(true)}
            pathologyOrders={pathologyOrders}
            onAdvanceLabStatus={handleAdvanceLabStatus}
            onBillLabOrder={handleBillLabOrder}
            inventory={inventory}
            onRestockItem={handleRestockItem}
            onNavigateToBilling={handleNavigateToBilling}
          />
        )}
      </div>

      <CreateInvoiceModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        activeTenant={activeTenant}
        patients={patients}
        onCreateInvoice={handleCreateInvoice}
      />

      <PaymentLinkModal
        open={paymentLinkOpen}
        onClose={() => setPaymentLinkOpen(false)}
        invoice={selectedInvoice}
        onDispatched={(channel) => {
          if (selectedInvoice) {
            pushNotification(
              `Payment link sent (${selectedInvoice.id})`,
              `Checkout link dispatched to ${selectedInvoice.patientName} via ${channel}.`,
              'info'
            );
          }
        }}
      />

      <PrintReceiptModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        invoice={selectedInvoice}
        tenant={activeTenant}
      />

      <DictateRxModal
        open={dictateRxOpen}
        onClose={() => setDictateRxOpen(false)}
        patients={patients}
        onSavePrescription={handleSavePrescription}
      />
    </div>
  );
}
