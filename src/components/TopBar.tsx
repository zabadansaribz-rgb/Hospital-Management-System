import React, { useState, useRef, useEffect } from 'react';
import { ClinicalNotification } from '../types/clinical';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  notifications: ClinicalNotification[];
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
  onOpenDictateRx: () => void;
  opdLive: boolean;
  onToggleOpdLive: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  searchQuery,
  onSearchChange,
  notifications,
  onMarkAllRead,
  onMarkRead,
  onOpenDictateRx,
  opdLive,
  onToggleOpdLive,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="no-print bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg py-3 flex flex-wrap items-center justify-between gap-gutter-md">
      <div className="flex items-center gap-gutter-md flex-1 min-w-[260px] max-w-xl">
        <label className="flex-1">
          <span className="sr-only font-label text-label-md">
            Search invoice number, patient, or MRN
          </span>
          <div className="relative flex items-center">
            <span
              className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search invoice #, patient MRN, or insurance claim..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary transition-colors duration-state-change"
            />
          </div>
        </label>
      </div>

      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={onToggleOpdLive}
          role="status"
          title="Toggle OPD Session status"
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-colors duration-state-change whitespace-nowrap shrink-0 ${
            opdLive
              ? 'bg-success-container text-on-success-container'
              : 'bg-warning-container text-on-warning-container'
          }`}
        >
          <span
            className={`inline-block w-2 h-2 rounded-full ${
              opdLive ? 'bg-success' : 'bg-warning'
            }`}
            aria-hidden="true"
          />
          <span className="font-label text-label-md">
            {opdLive ? 'OPD Session Live' : 'OPD Paused'}
          </span>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Open clinical notifications"
            aria-expanded={notifOpen}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-error" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 z-40 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between bg-light-surface-container-low">
                <span className="font-title text-title-md text-light-on-surface">
                  Clinical &amp; Billing Alerts
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-light-outline-variant">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center font-body text-body-sm text-light-on-surface-variant">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <button
                      key={notif.id}
                      type="button"
                      onClick={() => onMarkRead(notif.id)}
                      className={`w-full text-left px-4 py-3 flex flex-col gap-1 transition-colors hover:bg-light-surface-container-low ${
                        !notif.read ? 'bg-light-secondary-container/20' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-on-surface">
                          {notif.title}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant shrink-0">
                          {notif.time}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {notif.detail}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Dictate Rx */}
        <button
          type="button"
          onClick={onOpenDictateRx}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            mic
          </span>
          <span className="font-label text-label-lg">Dictate Rx</span>
        </button>
      </div>
    </header>
  );
};
