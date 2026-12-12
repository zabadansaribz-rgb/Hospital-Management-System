import React, { useState } from 'react';
import {
  AppointmentItem,
  DoctorQueueItem,
  InventoryItem,
  NavModuleId,
  PathologyOrder,
  PatientRecord,
  PrescriptionRecord,
  TenantBranch,
} from '../types/clinical';
import { formatINR } from '../utils/formatters';

interface ClinicalModuleViewProps {
  moduleId: Exclude<NavModuleId, 'billing'>;
  activeTenant: TenantBranch;
  searchQuery: string;
  doctorQueue: DoctorQueueItem[];
  onAdvanceQueueStatus: (id: string) => void;
  appointments: AppointmentItem[];
  onToggleCheckIn: (id: string) => void;
  patients: PatientRecord[];
  onAddPatient: (patient: PatientRecord) => void;
  prescriptions: PrescriptionRecord[];
  onOpenDictateRx: () => void;
  pathologyOrders: PathologyOrder[];
  onAdvanceLabStatus: (id: string) => void;
  onBillLabOrder: (order: PathologyOrder) => void;
  inventory: InventoryItem[];
  onRestockItem: (sku: string, delta: number) => void;
  onNavigateToBilling: (mrn?: string) => void;
}

export const ClinicalModules: React.FC<ClinicalModuleViewProps> = ({
  moduleId,
  activeTenant,
  searchQuery,
  doctorQueue,
  onAdvanceQueueStatus,
  appointments,
  onToggleCheckIn,
  patients,
  onAddPatient,
  prescriptions,
  onOpenDictateRx,
  pathologyOrders,
  onAdvanceLabStatus,
  onBillLabOrder,
  inventory,
  onRestockItem,
  onNavigateToBilling,
}) => {
  const [newPatientOpen, setNewPatientOpen] = useState(false);
  const [pName, setPName] = useState('');
  const [pAge, setPAge] = useState('42');
  const [pGender, setPGender] = useState<'M' | 'F'>('F');
  const [pPhone, setPPhone] = useState('+91 98220 ');
  const [pBlood, setPBlood] = useState('O+');

  const q = searchQuery.trim().toLowerCase();

  if (moduleId === 'doctor-workspace') {
    const filtered = doctorQueue.filter(
      (item) =>
        !q ||
        item.patientName.toLowerCase().includes(q) ||
        item.mrn.toLowerCase().includes(q) ||
        item.chiefComplaint.toLowerCase().includes(q)
    );
    return (
      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Doctor Workspace
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {activeTenant.name} • Cardiology OPD Queue — Dr. Ananya Deshmukh
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDictateRx}
            className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
          >
            <span className="material-symbols-outlined text-[18px]">mic</span>
            Dictate New Rx
          </button>
        </div>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="px-gutter-md py-3 border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-low">
            <h2 className="font-title text-title-md text-light-on-surface">
              Active OPD Queue ({filtered.length})
            </h2>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Click status action to advance patient flow
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface-container-low/50">
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Token</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Patient &amp; MRN</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Chief Complaint &amp; Vitals</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Status</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-light-surface-container-low/50">
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-primary tabular-nums">
                      {row.token} · {row.slotTime}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-label text-label-lg text-light-on-surface">
                        {row.patientName}
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {row.mrn} · {row.ageGender}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-body text-body-md text-light-on-surface">
                        {row.chiefComplaint}
                      </div>
                      <div className="font-mono text-mono-sm text-light-on-surface-variant">
                        {row.vitals}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-label-md ${
                          row.status === 'In Consultation'
                            ? 'bg-success-container text-on-success-container'
                            : row.status === 'Vitals Done'
                            ? 'bg-info-container text-on-info-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onAdvanceQueueStatus(row.id)}
                          className="px-2.5 py-1 rounded border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                        >
                          Advance
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigateToBilling(row.mrn)}
                          className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                        >
                          Open Bill
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    );
  }

  if (moduleId === 'appointments') {
    const filtered = appointments.filter(
      (a) =>
        !q ||
        a.patientName.toLowerCase().includes(q) ||
        a.mrn.toLowerCase().includes(q) ||
        a.token.toLowerCase().includes(q)
    );
    return (
      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Appointments &amp; QR Check-In
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {activeTenant.name} • Real-time QR token kiosk &amp; OPD desk arrivals
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {filtered.map((apt) => (
            <article
              key={apt.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-sm text-light-primary">{apt.token}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {apt.time} · {apt.mode}
                  </span>
                </div>
                <h2 className="font-title text-title-md text-light-on-surface">
                  {apt.patientName} ({apt.mrn})
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {apt.department} · {apt.doctor}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleCheckIn(apt.id)}
                className={`px-3 py-2 rounded font-label text-label-md whitespace-nowrap shrink-0 ${
                  apt.checkedIn
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                }`}
              >
                {apt.checkedIn ? 'QR Checked In' : 'Check In Now'}
              </button>
            </article>
          ))}
        </div>
      </main>
    );
  }

  if (moduleId === 'patients') {
    const filtered = patients.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.phone.includes(q)
    );
    const handleCreatePatient = (e: React.FormEvent) => {
      e.preventDefault();
      if (!pName.trim()) return;
      onAddPatient({
        mrn: `MRN-${88460 + patients.length}`,
        name: pName.trim(),
        age: Number(pAge) || 35,
        gender: pGender,
        phone: pPhone.trim(),
        bloodGroup: pBlood,
        lastVisit: 'Dec 12, 2026',
        primaryDoctor: 'Dr. Ananya Deshmukh',
      });
      setPName('');
      setNewPatientOpen(false);
    };

    return (
      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Patient Directory
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {activeTenant.name} • Unified MRN registry &amp; billing links
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewPatientOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            Register Patient
          </button>
        </div>

        {newPatientOpen && (
          <form
            onSubmit={handleCreatePatient}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <label className="sm:col-span-2 flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Full Name</span>
              <input
                type="text"
                required
                placeholder="Patient name"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Age / Sex</span>
              <div className="flex gap-1">
                <input
                  type="number"
                  value={pAge}
                  onChange={(e) => setPAge(e.target.value)}
                  className="w-16 rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-2 text-body-sm tabular-nums"
                />
                <select
                  value={pGender}
                  onChange={(e) => setPGender(e.target.value as 'M' | 'F')}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-2 text-body-sm"
                >
                  <option value="F">F</option>
                  <option value="M">M</option>
                </select>
              </div>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">Phone &amp; Blood</span>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={pPhone}
                  onChange={(e) => setPPhone(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-2 text-body-sm"
                />
                <input
                  type="text"
                  value={pBlood}
                  onChange={(e) => setPBlood(e.target.value)}
                  className="w-14 rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-2 text-body-sm"
                />
              </div>
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              Save MRN
            </button>
          </form>
        )}

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">MRN</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Patient</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Contact</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Primary Clinician</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">Billing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((p) => (
                  <tr key={p.mrn}>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-primary">{p.mrn}</td>
                    <td className="px-4 py-3">
                      <div className="font-label text-label-lg text-light-on-surface">{p.name}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {p.age}y · {p.gender} · Blood {p.bloodGroup}
                        {p.insurancePlan ? ` · ${p.insurancePlan}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {p.phone}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {p.primaryDoctor}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onNavigateToBilling(p.mrn)}
                        className="px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-md text-light-primary hover:bg-light-surface-container-low"
                      >
                        View Invoices
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    );
  }

  if (moduleId === 'prescriptions') {
    const filtered = prescriptions.filter(
      (rx) =>
        !q ||
        rx.patientName.toLowerCase().includes(q) ||
        rx.mrn.toLowerCase().includes(q) ||
        rx.diagnosis.toLowerCase().includes(q)
    );
    return (
      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              AI Prescriptions
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {activeTenant.name} • Digitized voice prescriptions &amp; pharmacy order sync
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDictateRx}
            className="inline-flex items-center gap-2 px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
          >
            <span className="material-symbols-outlined text-[18px]">mic</span>
            Dictate New Rx
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          {filtered.map((rx) => (
            <article
              key={rx.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-light-outline-variant">
                <div>
                  <span className="font-mono text-mono-sm text-light-primary">{rx.id}</span>
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {rx.patientName} ({rx.mrn})
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {rx.diagnosis}
                  </p>
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {rx.issuedAt}
                </span>
              </div>

              <ul className="flex flex-col gap-1.5">
                {rx.medications.map((med, i) => (
                  <li
                    key={i}
                    className="bg-light-surface-container-low rounded px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-label text-label-md text-light-on-surface">{med.name}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {med.dosage}
                      </div>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      {med.duration}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between pt-1">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Signed by {rx.doctor}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateToBilling(rx.mrn)}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  View Billing Ledger
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    );
  }

  if (moduleId === 'pathology') {
    const filtered = pathologyOrders.filter(
      (o) =>
        !q ||
        o.patientName.toLowerCase().includes(q) ||
        o.labNumber.toLowerCase().includes(q) ||
        o.panelName.toLowerCase().includes(q)
    );
    return (
      <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Pathology Lab
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {activeTenant.name} • Active specimen tracking &amp; automated charge capture
          </p>
        </div>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Lab #</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Patient</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Assay / Panel</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Status</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">Charge</th>
                  <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((order) => (
                  <tr key={order.id}>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-primary">
                      {order.labNumber}
                      {order.priority === 'STAT' && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-light-error-container text-light-on-error-container text-label-sm">
                          STAT
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-label text-label-lg text-light-on-surface">
                        {order.patientName}
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {order.mrn}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface">
                      {order.panelName}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-label-md ${
                          order.status === 'Verified'
                            ? 'bg-success-container text-on-success-container'
                            : order.status === 'Processing'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-info-container text-on-info-container'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-label text-label-lg tabular-nums">
                      {formatINR(order.chargeAmount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {order.status !== 'Verified' && (
                          <button
                            type="button"
                            onClick={() => onAdvanceLabStatus(order.id)}
                            className="px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            Advance
                          </button>
                        )}
                        {!order.billed ? (
                          <button
                            type="button"
                            onClick={() => onBillLabOrder(order)}
                            className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            Post to Invoice
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onNavigateToBilling(order.mrn)}
                            className="px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-label-md"
                          >
                            Billed · View
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    );
  }

  // Inventory Module
  const filteredInventory = inventory.filter(
    (item) =>
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
  );

  return (
    <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Pharmacy &amp; Clinical Inventory
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {activeTenant.name} • Stock levels, immunoassay reagents, and unit pricing
        </p>
      </div>

      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">SKU</th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Item</th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant">Category</th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">Stock</th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">Unit Price</th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant text-right">Replenish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredInventory.map((item) => {
                const isLow = item.stock <= item.reorderLevel;
                return (
                  <tr key={item.sku}>
                    <td className="px-4 py-3 font-mono text-mono-sm text-light-primary">
                      {item.sku}
                    </td>
                    <td className="px-4 py-3 font-label text-label-lg text-light-on-surface">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md text-light-on-surface-variant">
                      {item.category}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <span
                        className={`px-2 py-0.5 rounded-full text-label-md ${
                          isLow
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {item.stock} {item.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-body text-body-md tabular-nums">
                      {formatINR(item.unitPrice)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onRestockItem(item.sku, 25)}
                        className="px-3 py-1 rounded border border-light-outline-variant font-label text-label-md text-light-primary hover:bg-light-surface-container-low"
                      >
                        +25 {item.unit}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};
