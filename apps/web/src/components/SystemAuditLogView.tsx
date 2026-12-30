'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { StaffUser } from '@hosos/types';
import { ShieldCheck, Search, RefreshCw, Download, Clock, User, RotateCcw } from 'lucide-react';
import { useFeedback } from '@/context/FeedbackContext';

interface AuditLogEntry {
  id: string;
  timestamp: string;
  category: string;
  roomNumber: string;
  headline: string;
  details: string;
  amount?: number;
  actor: {
    staffId: string;
    staffName: string;
    role: string;
  };
}

const CATEGORIES = [
  { id: 'ALL', label: 'All Actions' },
  { id: 'OCCUPANCY', label: 'Rooms & Check-In/Out' },
  { id: 'ORDER_INCREMENT', label: 'Kitchen & Bar POS' },
  { id: 'PAYMENT', label: 'Payments' },
  { id: 'SERVICE', label: 'Services & Config' },
  { id: 'MAINTENANCE', label: 'Maintenance' },
  { id: 'SYSTEM', label: 'System & Deletions' },
];

export default function SystemAuditLogView({ activeStaff }: { activeStaff: StaffUser }) {
  const { showSuccess, showFailed, showConfirm } = useFeedback();
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const isAdminUser = ['SUPERADMIN', 'OWNER', 'ADMIN'].includes((activeStaff?.role || '').toUpperCase());

  const isRestorableLog = (log: AuditLogEntry): boolean => {
    if (!log.roomNumber || ['RESORT', 'RESORT-HQ', 'ACCOUNTS-AUDIT', 'GENERAL_EXPENSE', 'POS-OUTLET', 'FRONT-DESK', 'RESERVATIONS'].includes(log.roomNumber)) {
      return false;
    }
    return /Room Settings Updated|New Room Created|Room Metadata Updated|Guest Check-In Activated|Guest Check-Out|Room Status Transitioned/i.test(
      log.headline || ''
    );
  };

  const handleRestoreSingle = (log: AuditLogEntry) => {
    showConfirm(
      `Restore Action for ${log.roomNumber}?`,
      `This will re-apply "${log.headline}" to room "${log.roomNumber}" in MongoDB without deleting any orders, folios, or audit logs.`,
      async () => {
        try {
          setRestoringId(log.id);
          const res = await fetch(
            `/api/admin/recover-rooms?role=${encodeURIComponent(activeStaff.role)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'RESTORE_SINGLE_LOG', logId: log.id }),
            }
          );
          const data = await res.json();
          if (data.success) {
            showSuccess('Action Restored', data.message || `Restored ${log.roomNumber}.`);
            fetchLogs();
          } else {
            showFailed('Restore Failed', data.error || 'Could not restore this audit log entry.');
          }
        } catch (err: any) {
          showFailed('Network Error', err.message);
        } finally {
          setRestoringId(null);
        }
      },
      { confirmText: 'Restore Action', variant: 'primary' }
    );
  };

  const handleRestoreAll = () => {
    showConfirm(
      'Restore All Rooms from Audit Logs?',
      'This will replay your room settings and occupancy audit logs chronologically to rebuild live room rates, names, and active check-ins without deleting any orders, folios, or audit logs.',
      async () => {
        try {
          setRestoringId('ALL');
          const res = await fetch(
            `/api/admin/recover-rooms?role=${encodeURIComponent(activeStaff.role)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'RESTORE_FROM_AUDIT_LOGS' }),
            }
          );
          const data = await res.json();
          if (data.success) {
            showSuccess(
              'Rooms Restored from Logs',
              `Restored ${data.restoredRooms || 0} room(s) (${(data.occupiedRooms || []).length} currently occupied).`
            );
            fetchLogs();
          } else {
            showFailed('Restore Failed', data.error || 'Could not restore rooms.');
          }
        } catch (err: any) {
          showFailed('Network Error', err.message);
        } finally {
          setRestoringId(null);
        }
      },
      { confirmText: 'Restore All Rooms', variant: 'primary' }
    );
  };
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;

  const fetchLogs = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ category, limit: '250' });
      if (search.trim()) params.set('search', search.trim());
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      const res = await fetch(`/api/audit-logs?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.warn('Could not load system audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  }, [category, search, startDate, endDate]);

  useEffect(() => {
    fetchLogs();
    setPage(1);
  }, [fetchLogs]);

  const handleExportCsv = () => {
    const header = ['Date/Time', 'User', 'Role', 'Category', 'Target', 'Action', 'Details', 'Amount'];
    const rows = logs.map((l) => [
      new Date(l.timestamp).toISOString(),
      `"${(l.actor?.staffName || '').replace(/"/g, '""')}"`,
      l.actor?.role || '',
      l.category,
      `"${(l.roomNumber || '').replace(/"/g, '""')}"`,
      `"${(l.headline || '').replace(/"/g, '""')}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
      l.amount ?? '',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `osieka-system-audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showSuccess('Audit Log Exported', `Exported ${logs.length} audit log entries to CSV.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', padding: '24px 0' }}>
      {/* Header */}
      <div className="ent-card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldCheck size={24} color="var(--brand-primary)" />
            <div>
              <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                System Audit Log
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                Immutable chronological trail of every user action and data change with date, time, and staff attribution
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {isAdminUser && (
              <button
                onClick={handleRestoreAll}
                disabled={restoringId === 'ALL'}
                className="btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.78rem', gap: '5px' }}
              >
                <RotateCcw size={14} />
                <span>{restoringId === 'ALL' ? 'Restoring...' : 'Restore All from Logs'}</span>
              </button>
            )}
            <button onClick={fetchLogs} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>
            <button onClick={handleExportCsv} className="btn-primary" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="ent-card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                style={{
                  padding: '5px 11px',
                  fontSize: '0.74rem',
                  fontWeight: active ? 700 : 500,
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-primary)',
                  color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '10px' }} />
            <input
              type="text"
              placeholder="Filter by user name, action, room, or details..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', paddingLeft: '32px', fontSize: '0.8rem' }}
            />
          </div>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            title="Start Date"
            style={{ fontSize: '0.78rem', padding: '6px 10px' }}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            title="End Date"
            style={{ fontSize: '0.78rem', padding: '6px 10px' }}
          />
        </div>
      </div>

      {/* Audit Table */}
      <div className="ent-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Logged Events ({logs.length})
          </span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Viewing as {activeStaff.name} ({activeStaff.role})
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="ent-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>User</th>
                <th>Category</th>
                <th>Target</th>
                <th>Action &amp; Data Change Details</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                {isAdminUser && <th style={{ textAlign: 'right' }}>Restore</th>}
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? (
                logs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((log) => (
                  <tr key={log.id}>
                    <td style={{ whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Clock size={12} color="var(--text-muted)" />
                        {new Date(log.timestamp).toLocaleString('en-NG', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <User size={13} color="var(--brand-primary)" />
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                            {log.actor?.staffName || 'System'}
                          </div>
                          <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                            {(log.actor?.role || 'STAFF').replace(/_/g, ' ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-neutral" style={{ fontSize: '0.68rem' }}>
                        {log.category.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600 }}>
                      {log.roomNumber}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)' }}>
                        {log.headline}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.4 }}>
                        {log.details}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                      {log.amount !== undefined && log.amount !== null && log.amount > 0
                        ? `₦${Number(log.amount).toLocaleString()}`
                        : '—'}
                    </td>
                    {isAdminUser && (
                      <td style={{ textAlign: 'right' }}>
                        {isRestorableLog(log) ? (
                          <button
                            type="button"
                            disabled={restoringId === log.id}
                            onClick={() => handleRestoreSingle(log)}
                            title={`Restore "${log.headline}"`}
                            className="btn-secondary"
                            style={{ padding: '4px 8px', fontSize: '0.72rem', gap: '4px' }}
                          >
                            <RotateCcw size={12} />
                            <span>{restoringId === log.id ? '...' : 'Restore'}</span>
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isAdminUser ? 7 : 6} style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}>
                    {isLoading ? 'Loading system audit logs...' : 'No audit log entries match your filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {logs.length > PAGE_SIZE && (
          <div style={{ padding: '10px 18px', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, logs.length)} of {logs.length}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
              >
                Prev
              </button>
              <span style={{ fontWeight: 600 }}>
                {page} / {Math.max(1, Math.ceil(logs.length / PAGE_SIZE))}
              </span>
              <button
                type="button"
                disabled={page >= Math.ceil(logs.length / PAGE_SIZE)}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
