import React, { useState, useRef, useEffect } from 'react';
import { NavModuleId, TenantBranch } from '../types/clinical';
import { DOCTOR_AVATAR_URL } from '../data/initialData';

interface SidebarProps {
  activeNav: NavModuleId;
  onSelectNav: (nav: NavModuleId) => void;
  tenants: TenantBranch[];
  activeTenant: TenantBranch;
  onSelectTenant: (tenantId: string) => void;
  doctorQueueCount: number;
  pathologyAlertCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  tenants,
  activeTenant,
  onSelectTenant,
  doctorQueueCount,
  pathologyAlertCount,
}) => {
  const [tenantMenuOpen, setTenantMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const tenantDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tenantDropdownRef.current &&
        !tenantDropdownRef.current.contains(event.target as Node)
      ) {
        setTenantMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: {
    id: NavModuleId;
    label: string;
    icon: string;
    badge?: { count: number; variant: 'numeric' | 'warning' };
  }[] = [
    {
      id: 'doctor-workspace',
      label: 'Doctor Workspace',
      icon: 'stethoscope',
      badge: { count: doctorQueueCount, variant: 'numeric' },
    },
    {
      id: 'appointments',
      label: 'Appointments & QR',
      icon: 'qr_code_scanner',
    },
    {
      id: 'patients',
      label: 'Patients',
      icon: 'group',
    },
    {
      id: 'prescriptions',
      label: 'AI Prescriptions',
      icon: 'prescriptions',
    },
    {
      id: 'pathology',
      label: 'Pathology Lab',
      icon: 'biotech',
      badge: { count: pathologyAlertCount, variant: 'warning' },
    },
    {
      id: 'billing',
      label: 'Billing & Invoices',
      icon: 'receipt_long',
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: 'inventory_2',
    },
  ];

  return (
    <aside className="no-print w-full lg:w-64 lg:min-h-screen shrink-0 bg-light-surface-container-low border-b lg:border-b-0 lg:border-r border-light-outline-variant flex flex-col justify-between p-gutter-md gap-gutter-lg">
      <div className="flex flex-col gap-gutter-lg">
        {/* Brand Mark */}
        <div className="flex items-center gap-gutter-sm px-2 pt-1">
          <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              local_hospital
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface leading-tight">
              Arnav Hospital
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant">
              Enterprise SaaS
            </span>
          </div>
        </div>

        {/* Multi-Tenant Hospital Switcher */}
        <div className="relative" ref={tenantDropdownRef}>
          <button
            type="button"
            onClick={() => setTenantMenuOpen((prev) => !prev)}
            aria-expanded={tenantMenuOpen}
            aria-label="Switch hospital tenant"
            className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary rounded p-2.5 flex items-center justify-between gap-2 transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="material-symbols-outlined text-[18px] text-light-primary shrink-0"
                aria-hidden="true"
              >
                domain
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-label text-label-md text-light-on-surface truncate">
                  {activeTenant.name}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {activeTenant.code}
                </span>
              </div>
            </div>
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              unfold_more
            </span>
          </button>

          {tenantMenuOpen && (
            <div
              role="menu"
              className="absolute left-0 right-0 mt-1.5 z-30 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg p-1 flex flex-col gap-0.5"
            >
              {tenants.map((tenant) => {
                const isSelected = tenant.id === activeTenant.id;
                return (
                  <button
                    key={tenant.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectTenant(tenant.id);
                      setTenantMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded flex items-center justify-between gap-2 transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-light-secondary-container/50 text-light-primary'
                        : 'hover:bg-light-surface-container-low text-light-on-surface'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-label text-label-md truncate">{tenant.name}</div>
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {tenant.code} · {tenant.city}
                      </div>
                    </div>
                    {isSelected && (
                      <span
                        className="material-symbols-outlined text-[16px] text-light-primary shrink-0"
                        aria-hidden="true"
                      >
                        check
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Clinical Navigation */}
        <nav aria-label="Clinical Modules" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                  isActive
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </span>

                {item.badge && item.badge.count > 0 && (
                  <span
                    role="status"
                    className={
                      item.badge.variant === 'numeric'
                        ? `inline-flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full tabular-nums ${
                            isActive
                              ? 'bg-light-on-primary text-light-primary'
                              : 'bg-light-primary text-light-on-primary'
                          }`
                        : 'inline-flex items-center px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums'
                    }
                  >
                    <span className="font-label text-label-md">{item.badge.count}</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Clinician Identity Footer */}
      <div className="pt-gutter-md border-t border-light-outline-variant flex items-center gap-2.5 px-1">
        {!avatarError ? (
          <img
            src={DOCTOR_AVATAR_URL}
            alt="Dr. Ananya Deshmukh"
            referrerPolicy="no-referrer"
            onError={() => setAvatarError(true)}
            className="w-9 h-9 rounded-full object-cover border border-light-outline-variant shrink-0"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant flex items-center justify-center font-label text-label-md shrink-0">
            AD
          </div>
        )}
        <div className="flex flex-col min-w-0">
          <span className="font-label text-label-lg text-light-on-surface truncate">
            Dr. Ananya Deshmukh
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant truncate">
            MD, Cardiology
          </span>
        </div>
      </div>
    </aside>
  );
};
