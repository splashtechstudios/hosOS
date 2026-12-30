'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Sun,
  Filter,
  Trash2,
  Search,
  RefreshCw,
} from 'lucide-react';
import { StaffUser } from '@hosos/types';
import { useFeedback } from '@/context/FeedbackContext';

type RangeFilter = 'DAILY' | 'WEEKLY' | 'TIMELINE';
type DeptFilter = 'ALL' | 'BAR' | 'KITCHEN' | 'ROOMS';

interface DeptSummary {
  key: 'ROOMS' | 'KITCHEN' | 'BAR';
  name: string;
  revenue: number;
  inflow: number;
  quantity: number;
  pct: number;
  color: string;
}

interface ItemBreakdownRow {
  key: string;
  itemName: string;
  department: 'ROOMS' | 'KITCHEN' | 'BAR';
  totalQuantity: number;
  revenue: number;
  inflow: number;
  purchaseCount: number;
  lastPurchasedAt: string;
}

interface PurchaseHistoryRow {
  id: string;
  sourceType: 'ORDER' | 'FOLIO';
  sourceId: string;
  refNumber: string;
  department: 'ROOMS' | 'KITCHEN' | 'BAR';
  itemName: string;
  quantity: number;
  unitPrice: number;
  revenue: number;
  inflow: number;
  roomNumber?: string;
  actorName: string;
  timestamp: string;
  status: string;
}

export default function DashboardView({ activeStaff }: { activeStaff: StaffUser }) {
  const { showSuccess, showFailed, showConfirm } = useFeedback();
  const [range, setRange] = useState<RangeFilter>('DAILY');
  const [department, setDepartment] = useState<DeptFilter>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [itemSearch, setItemSearch] = useState<string>('');
  const [selectedItemName, setSelectedItemName] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const [summary, setSummary] = useState<{
    totalRevenue: number;
    totalInflow: number;
    occupancyPct: number;
    occupiedRoomsCount: number;
    totalRoomsCount: number;
    adr: number;
    revPar: number;
    departments: DeptSummary[];
  }>({
    totalRevenue: 0,
    totalInflow: 0,
    occupancyPct: 0,
    occupiedRoomsCount: 0,
    totalRoomsCount: 0,
    adr: 0,
    revPar: 0,
    departments: [
      { key: 'ROOMS', name: 'Rooms & Suites', revenue: 0, inflow: 0, quantity: 0, pct: 0, color: 'var(--brand-primary)' },
      { key: 'KITCHEN', name: 'Kitchen & Dining', revenue: 0, inflow: 0, quantity: 0, pct: 0, color: 'var(--emerald-primary)' },
      { key: 'BAR', name: 'Bar & Lounge', revenue: 0, inflow: 0, quantity: 0, pct: 0, color: 'var(--amber-primary)' },
    ],
  });
  const [itemBreakdown, setItemBreakdown] = useState<ItemBreakdownRow[]>([]);
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseHistoryRow[]>([]);
  const [managerSheets, setManagerSheets] = useState<any[]>([]);

  const PAGE_SIZE = 10;
  const [itemPage, setItemPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [sheetsPage, setSheetsPage] = useState(1);

  const isAdminUser = ['SUPERADMIN', 'OWNER', 'ADMIN'].includes((activeStaff?.role || '').toUpperCase());

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const fetchReport = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ range, department });
      if (range === 'TIMELINE') {
        if (startDate) params.set('startDate', startDate);
        if (endDate) params.set('endDate', endDate);
      }
      const res = await fetch(`/api/dashboard/report?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary);
        setItemBreakdown(data.itemBreakdown || []);
        setPurchaseHistory(data.purchaseHistory || []);
        setManagerSheets(data.sheets || []);
      }
    } catch (err) {
      console.warn('Could not load dashboard report:', err);
    } finally {
      setIsLoading(false);
    }
  }, [range, department, startDate, endDate]);

  useEffect(() => {
    fetchReport();
    setItemPage(1);
    setHistoryPage(1);
  }, [fetchReport]);

  const renderPagination = (page: number, totalItems: number, onChange: (p: number) => void) => {
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
    if (totalItems <= PAGE_SIZE) return null;
    return (
      <div
        style={{
          padding: '10px 18px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.75rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span>
          Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalItems)} of {totalItems}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
            className="btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.72rem' }}
          >
            Prev
          </button>
          <span style={{ fontWeight: 600 }}>
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onChange(page + 1)}
            className="btn-secondary"
            style={{ padding: '4px 10px', fontSize: '0.72rem' }}
          >
            Next
          </button>
        </div>
      </div>
    );
  };

  const formatNaira = (amount: number) =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const handleExport = (reportType: string, exportEndpoint: string) => {
    window.open(exportEndpoint, '_blank');
    showSuccess(
      'Report Exported',
      `${reportType} generated for ${activeStaff?.name || 'Administrator'}.`,
      'Formatted for FIRS tax compliance and executive review.'
    );
  };

  const handleDeleteHistoryItem = (row: PurchaseHistoryRow) => {
    const targetLabel = row.sourceType === 'ORDER' ? `Order #${row.refNumber}` : `Folio #${row.refNumber}`;
    showConfirm(
      `Delete ${targetLabel}?`,
      `This will permanently delete ${targetLabel} (${row.itemName}) from MongoDB so it no longer appears in live reports.`,
      async () => {
        try {
          const endpoint =
            row.sourceType === 'ORDER'
              ? `/api/orders?id=${encodeURIComponent(row.sourceId)}&role=${encodeURIComponent(activeStaff.role)}`
              : `/api/folios?id=${encodeURIComponent(row.sourceId)}&role=${encodeURIComponent(activeStaff.role)}`;
          const res = await fetch(endpoint, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            showSuccess('Record Deleted', data.message || `${targetLabel} deleted.`);
            fetchReport();
          } else {
            showFailed('Delete Failed', data.error || 'Could not delete record.');
          }
        } catch (err: any) {
          showFailed('Network Error', err.message);
        }
      },
      { confirmText: 'Delete Permanently', variant: 'danger' }
    );
  };

  const handleDeleteSheet = (sheetId: string, date: string) => {
    showConfirm(
      `Delete Operational Sheet (${date})?`,
      `This will permanently delete Daily Operational Sheet #${sheetId} from MongoDB.`,
      async () => {
        try {
          const res = await fetch(
            `/api/operations?sheetId=${encodeURIComponent(sheetId)}&role=${encodeURIComponent(activeStaff.role)}&actorName=${encodeURIComponent(activeStaff.name)}`,
            { method: 'DELETE' }
          );
          const data = await res.json();
          if (data.success) {
            showSuccess('Sheet Deleted', data.message || `Sheet #${sheetId} deleted.`);
            fetchReport();
          } else {
            showFailed('Delete Failed', data.error || 'Could not delete sheet.');
          }
        } catch (err: any) {
          showFailed('Network Error', err.message);
        }
      },
      { confirmText: 'Delete Sheet', variant: 'danger' }
    );
  };

  const visibleHistory = purchaseHistory.filter((h) => {
    if (selectedItemName && !h.itemName.toLowerCase().includes(selectedItemName.toLowerCase())) {
      return false;
    }
    if (itemSearch.trim()) {
      const q = itemSearch.toLowerCase();
      return (
        h.itemName.toLowerCase().includes(q) ||
        h.refNumber.toLowerCase().includes(q) ||
        h.actorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const rangeLabel =
    range === 'DAILY' ? 'Daily (Today)' : range === 'WEEKLY' ? 'Weekly (Last 7 Days)' : 'Timeline';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? '20px' : '26px', padding: isMobile ? '16px 0 32px' : '24px 0 40px' }}>
      {/* 1. Header & Global Filters */}
      <div
        style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          justifyContent: 'space-between',
          alignItems: isMobile ? 'flex-start' : 'flex-end',
          gap: '14px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: isMobile ? '1.3rem' : '1.55rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0, letterSpacing: '-0.025em' }}>
              Executive Overview
            </h2>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.7rem',
                fontWeight: 600,
                color: 'var(--emerald-text)',
                backgroundColor: 'var(--emerald-bg)',
                padding: '3px 9px',
                borderRadius: '999px',
              }}
            >
              <Sun size={12} />
              100% Off-Grid Solar
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
            Live departmental revenue, inflow &amp; item purchase history • {rangeLabel}
          </p>
        </div>

        {/* Range & Export Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', width: isMobile ? '100%' : 'auto' }}>
          <div
            style={{
              display: 'inline-flex',
              backgroundColor: 'var(--bg-surface)',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid var(--border-color)',
            }}
          >
            {([
              { id: 'DAILY', label: 'Daily' },
              { id: 'WEEKLY', label: 'Weekly' },
              { id: 'TIMELINE', label: 'Timeline' },
            ] as const).map((r) => {
              const isActive = range === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setRange(r.id)}
                  style={{
                    padding: '5px 11px',
                    fontSize: '0.74rem',
                    fontWeight: isActive ? 700 : 500,
                    borderRadius: '6px',
                    backgroundColor: isActive ? 'var(--brand-primary)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'var(--text-secondary)',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {r.label}
                </button>
              );
            })}
          </div>

          {range === 'TIMELINE' && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                title="Start date"
                style={{ fontSize: '0.74rem', padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                title="End date"
                style={{ fontSize: '0.74rem', padding: '4px 8px', borderRadius: '6px', border: '1px solid var(--border-color)' }}
              />
            </div>
          )}

          <button
            onClick={fetchReport}
            className="btn-secondary"
            style={{ padding: '6px 10px', fontSize: '0.74rem' }}
            title="Refresh live data"
          >
            <RefreshCw size={13} />
          </button>

          <button
            onClick={() => handleExport('Daily Flash & Trial Balance (CSV)', '/api/reports/export?type=TRIAL_BALANCE')}
            className="btn-secondary"
            style={{ padding: '6px 11px', fontSize: '0.74rem' }}
          >
            <FileText size={13} />
            <span>Flash CSV</span>
          </button>

          <button
            onClick={() => handleExport('7.5% FIRS VAT Schedule (CSV)', '/api/reports/export?type=TAX_SCHEDULE')}
            className="btn-secondary"
            style={{ padding: '6px 11px', fontSize: '0.74rem' }}
          >
            <FileSpreadsheet size={13} />
            <span>Tax CSV</span>
          </button>
        </div>
      </div>

      {/* 2. 4-Column KPI Strip: Total Revenue, Total Inflow, Occupancy, ADR */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          gap: isMobile ? '12px' : '18px',
        }}
      >
        {[
          {
            label: 'Total Revenue',
            value: formatNaira(summary.totalRevenue),
            sub: 'Billed across Rooms, Kitchen & Bar',
          },
          {
            label: 'Total Inflow',
            value: formatNaira(summary.totalInflow),
            sub: 'Cash, POS & Transfer received',
          },
          {
            label: 'Occupancy',
            value: `${summary.occupancyPct}%`,
            sub: `${summary.occupiedRoomsCount} of ${summary.totalRoomsCount} rooms occupied`,
          },
          {
            label: 'ADR / RevPAR',
            value: formatNaira(summary.adr),
            sub: `RevPAR: ${formatNaira(summary.revPar)}`,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              padding: isMobile ? '16px' : '20px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              {kpi.label}
            </span>
            <div
              style={{
                fontSize: isMobile ? '1.25rem' : '1.55rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '-0.02em',
              }}
            >
              {kpi.value}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* 3. Department Revenue & Inflow Breakdown + Totals */}
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: isMobile ? '16px 18px' : '18px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Revenue &amp; Inflow by Department
            </h3>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
              {rangeLabel} • Rooms, Kitchen, Bar &amp; Combined Total
            </p>
          </div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={13} color="var(--text-muted)" />
            {(['ALL', 'ROOMS', 'KITCHEN', 'BAR'] as const).map((dept) => {
              const active = department === dept;
              return (
                <button
                  key={dept}
                  onClick={() => setDepartment(dept)}
                  style={{
                    padding: '4px 10px',
                    fontSize: '0.72rem',
                    fontWeight: active ? 700 : 500,
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: active ? 'var(--brand-primary)' : 'var(--bg-primary)',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  {dept === 'ALL' ? 'All Depts' : dept.charAt(0) + dept.slice(1).toLowerCase()}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="ent-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Department</th>
                <th style={{ textAlign: 'right' }}>Items / Qty</th>
                <th style={{ textAlign: 'right' }}>Revenue (Billed)</th>
                <th style={{ textAlign: 'right' }}>Inflow (Collected)</th>
                <th style={{ textAlign: 'right' }}>Share</th>
              </tr>
            </thead>
            <tbody>
              {summary.departments
                .filter((d) => department === 'ALL' || d.key === department)
                .map((dept) => (
                  <tr key={dept.key}>
                    <td style={{ fontWeight: 600 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: dept.color }} />
                        {dept.name}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{dept.quantity}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                      {formatNaira(dept.revenue)}
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--emerald-text)' }}>
                      {formatNaira(dept.inflow)}
                    </td>
                    <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>{dept.pct}%</td>
                  </tr>
                ))}
              <tr style={{ backgroundColor: 'var(--bg-secondary)', fontWeight: 800 }}>
                <td>TOTAL (All Departments)</td>
                <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                  {summary.departments.reduce((s, d) => s + d.quantity, 0)}
                </td>
                <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                  {formatNaira(summary.totalRevenue)}
                </td>
                <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--emerald-text)' }}>
                  {formatNaira(summary.totalInflow)}
                </td>
                <td style={{ textAlign: 'right' }}>100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Item Breakdown (Quantity, Inflow, Revenue per Item) */}
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: isMobile ? '16px 18px' : '18px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Item Inflow &amp; Quantity Summary
            </h3>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
              Click any item row to filter its purchase history below
            </p>
          </div>
          {selectedItemName && (
            <button
              onClick={() => setSelectedItemName('')}
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: '0.72rem' }}
            >
              Clear Item Filter ({selectedItemName})
            </button>
          )}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="ent-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Item</th>
                <th>Department</th>
                <th style={{ textAlign: 'right' }}>Purchases</th>
                <th style={{ textAlign: 'right' }}>Total Qty</th>
                <th style={{ textAlign: 'right' }}>Revenue</th>
                <th style={{ textAlign: 'right' }}>Inflow</th>
              </tr>
            </thead>
            <tbody>
              {itemBreakdown.length > 0 ? (
                itemBreakdown
                  .slice((itemPage - 1) * PAGE_SIZE, itemPage * PAGE_SIZE)
                  .map((it) => {
                  const isSelected = selectedItemName === it.itemName;
                  return (
                    <tr
                      key={it.key}
                      onClick={() => setSelectedItemName(isSelected ? '' : it.itemName)}
                      style={{
                        cursor: 'pointer',
                        backgroundColor: isSelected ? 'var(--bg-secondary)' : undefined,
                      }}
                    >
                      <td style={{ fontWeight: 600 }}>{it.itemName}</td>
                      <td>
                        <span className="badge badge-neutral">{it.department}</span>
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{it.purchaseCount}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{it.totalQuantity}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{formatNaira(it.revenue)}</td>
                      <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--emerald-text)', fontWeight: 600 }}>
                        {formatNaira(it.inflow)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--text-muted)' }}>
                    {isLoading ? 'Loading item breakdown...' : 'No item purchases recorded for this filter.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {renderPagination(itemPage, itemBreakdown.length, setItemPage)}
      </div>

      {/* 5. Purchase History List (Filterable by Daily/Weekly/Timeline + Bar/Kitchen/Rooms + Search + Delete) */}
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: isMobile ? '16px 18px' : '18px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Purchase History
            </h3>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
              {visibleHistory.length} transaction line(s) • {rangeLabel} • {department === 'ALL' ? 'All Departments' : department}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <Search size={13} color="var(--text-muted)" style={{ position: 'absolute', left: '9px', top: '9px' }} />
              <input
                type="text"
                placeholder="Search item, ref, staff/guest..."
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                style={{
                  fontSize: '0.76rem',
                  padding: '5px 10px 5px 28px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)',
                  minWidth: '200px',
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="ent-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Date / Time</th>
                <th>Ref</th>
                <th>Item</th>
                <th>Dept</th>
                <th style={{ textAlign: 'right' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Revenue</th>
                <th style={{ textAlign: 'right' }}>Inflow</th>
                <th>Staff / Guest</th>
                {isAdminUser && <th style={{ textAlign: 'right' }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {visibleHistory.length > 0 ? (
                visibleHistory
                  .slice((historyPage - 1) * PAGE_SIZE, historyPage * PAGE_SIZE)
                  .map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {new Date(row.timestamp).toLocaleString('en-NG', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', fontWeight: 600 }}>
                      {row.refNumber}
                    </td>
                    <td style={{ fontWeight: 600 }}>{row.itemName}</td>
                    <td>
                      <span className="badge badge-neutral">{row.department}</span>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{row.quantity}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{formatNaira(row.revenue)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', color: 'var(--emerald-text)', fontWeight: 600 }}>
                      {formatNaira(row.inflow)}
                    </td>
                    <td style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{row.actorName}</td>
                    {isAdminUser && (
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => handleDeleteHistoryItem(row)}
                          title={`Delete ${row.sourceType === 'ORDER' ? 'Order' : 'Folio'} ${row.refNumber}`}
                          style={{
                            padding: '4px 7px',
                            borderRadius: '6px',
                            border: '1px solid #FECACA',
                            backgroundColor: '#FEF2F2',
                            color: '#DC2626',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={isAdminUser ? 9 : 8} style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--text-muted)' }}>
                    {isLoading ? 'Loading purchase history...' : 'No purchase history records match your filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {renderPagination(historyPage, visibleHistory.length, setHistoryPage)}
      </div>

      {/* 6. Daily Operational Submissions Table (with Admin Delete) */}
      <div
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: isMobile ? '16px 18px' : '18px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Daily Operational Submissions
            </h3>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
              Manager shift closures and audit status
            </p>
          </div>
          <span className="badge badge-neutral">{managerSheets.length} Reports</span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="ent-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Manager</th>
                <th>Occupied</th>
                <th>Gross Inflow</th>
                <th>Cash Handover</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Audited By</th>
                {isAdminUser && <th style={{ textAlign: 'right' }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {managerSheets.length > 0 ? (
                managerSheets
                  .slice((sheetsPage - 1) * PAGE_SIZE, sheetsPage * PAGE_SIZE)
                  .map((sheet) => {
                  const totalInflow =
                    (sheet.rooms?.roomRevenueTotal || 0) + (sheet.fbSales?.totalSalesAmount || 0);
                  const statusClass =
                    sheet.audit?.status === 'AUDITED_VERIFIED'
                      ? 'badge-clean'
                      : sheet.audit?.status === 'AUDIT_FLAGGED'
                        ? 'badge-danger'
                        : 'badge-warning';
                  return (
                    <tr key={sheet.sheetId || sheet.id || sheet._id}>
                      <td style={{ fontWeight: 600 }}>{sheet.date}</td>
                      <td>{sheet.managerName}</td>
                      <td>{sheet.rooms?.occupiedCount || 0} Rooms</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                        ₦{totalInflow.toLocaleString()}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                        ₦{(sheet.reconciliation?.totalPhysicalCashHandover || 0).toLocaleString()}
                      </td>
                      <td>
                        <span className={`badge ${statusClass}`}>
                          {sheet.audit?.status?.replace(/_/g, ' ') || 'SUBMITTED'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                        {sheet.audit?.auditedBy || 'Pending'}
                      </td>
                      {isAdminUser && (
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            onClick={() => handleDeleteSheet(sheet.sheetId, sheet.date)}
                            title={`Delete sheet ${sheet.sheetId}`}
                            style={{
                              padding: '4px 7px',
                              borderRadius: '6px',
                              border: '1px solid #FECACA',
                              backgroundColor: '#FEF2F2',
                              color: '#DC2626',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={isAdminUser ? 8 : 7} style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}>
                    No daily operational sheets submitted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {renderPagination(sheetsPage, managerSheets.length, setSheetsPage)}
      </div>
    </div>
  );
}
