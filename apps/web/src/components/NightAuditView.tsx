'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Moon, CheckCircle2, TrendingUp, AlertTriangle, Send, ShieldCheck } from 'lucide-react';
import { StaffUser } from '@hosos/types';
import { useFeedback } from '@/context/FeedbackContext';

export default function NightAuditView({ activeStaff }: { activeStaff: StaffUser }) {
  const { showConfirm, showSuccess, showFailed } = useFeedback();
  const [auditRunning, setAuditRunning] = useState(false);
  const [auditCompleted, setAuditCompleted] = useState(false);
  const [isSendingFlash, setIsSendingFlash] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('hosos_owner_report_email') || 'emmyjaff22@gmail.com';
    }
    return 'emmyjaff22@gmail.com';
  });
  const [metrics, setMetrics] = useState({
    currentBusinessDate: new Date().toISOString().split('T')[0],
    totalRoomsCount: 0,
    occupiedRoomsCount: 0,
    occupancyRate: '0.0',
    adr: 0,
    revPar: 0,
    roomRevenue: 0,
    roomInflow: 0,
    kitchenRevenue: 0,
    kitchenInflow: 0,
    barRevenue: 0,
    barInflow: 0,
    grossRevenue: 0,
    totalInflow: 0,
  });

  const fetchNightAuditStatus = async () => {
    try {
      const [auditRes, reportRes] = await Promise.all([
        fetch('/api/night-audit'),
        fetch('/api/dashboard/report?range=DAILY'),
      ]);
      const data = await auditRes.json();
      const report = await reportRes.json();
      const depts = report.summary?.departments || [];
      const roomsDept = depts.find((d: any) => d.key === 'ROOMS') || {};
      const kitchenDept = depts.find((d: any) => d.key === 'KITCHEN') || {};
      const barDept = depts.find((d: any) => d.key === 'BAR') || {};

      if (data.success) {
        setMetrics({
          currentBusinessDate: data.currentBusinessDate || new Date().toISOString().split('T')[0],
          totalRoomsCount: report.summary?.totalRoomsCount ?? data.totalRoomsCount ?? 0,
          occupiedRoomsCount: report.summary?.occupiedRoomsCount ?? data.occupiedRoomsCount ?? 0,
          occupancyRate: data.occupancyRate || '0.0',
          adr: report.summary?.adr ?? data.adr ?? 0,
          revPar: report.summary?.revPar ?? data.revPar ?? 0,
          roomRevenue: roomsDept.revenue ?? data.roomRevenue ?? 0,
          roomInflow: roomsDept.inflow ?? 0,
          kitchenRevenue: kitchenDept.revenue ?? 0,
          kitchenInflow: kitchenDept.inflow ?? 0,
          barRevenue: barDept.revenue ?? 0,
          barInflow: barDept.inflow ?? 0,
          grossRevenue: report.summary?.totalRevenue ?? data.grossRevenue ?? 0,
          totalInflow: report.summary?.totalInflow ?? 0,
        });
      }
    } catch (_) {}
  };

  useEffect(() => {
    fetchNightAuditStatus();
  }, []);

  const formatNaira = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const handleRunAudit = () => {
    showConfirm(
      'Execute End-of-Day Night Audit Close?',
      'This will close the active business day for Osieka Resort in MongoDB Atlas, reconcile all trial balance folios, post nightly room rack rates + FIRS VAT (7.5%) + Consumption Tax (5%), lock registers, and roll to the next operating date.',
      async () => {
        setAuditRunning(true);
        try {
          const res = await fetch('/api/night-audit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ staff: activeStaff }),
          });
          const data = await res.json();
          setAuditRunning(false);

          if (data.success) {
            setAuditCompleted(true);
            fetchNightAuditStatus();
            if (isAutoSendEnabled) {
              fetch('/api/night-audit/flash-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  staffName: activeStaff?.name,
                  recipientEmail: ownerEmail || undefined,
                  whatsappPhone: whatsappNumber || undefined,
                }),
              }).catch(() => {});
            }
            showSuccess(
              'Night Audit Rollover Completed Successfully!',
              data.message,
              `Business Date Rolled: ${data.summary?.businessDate || 'Today'} → ${data.summary?.nextBusinessDate || 'Tomorrow'} | Occupied Rooms: ${data.summary?.totalRoomsOccupied || 0} (${data.summary?.occupancyRate || '0.0%'}) | Total Daily Revenue: ₦${Number(data.summary?.totalDailyRevenue || 0).toLocaleString()}`
            );
          } else {
            showFailed('Night Audit Failed', data.error || 'Server error occurred during rollover');
          }
        } catch (err: any) {
          setAuditRunning(false);
          showFailed('Network Error', err.message || 'Could not communicate with night audit API');
        }
      },
      {
        confirmText: 'Execute Midnight Rollover',
        variant: 'primary',
        details: 'Operating Ledger: MongoDB Atlas | Auditor: ' + (activeStaff?.name || 'Staff') + ' (' + (activeStaff?.role || 'AUDITOR') + ')'
      }
    );
  };
  const [whatsappNumber, setWhatsappNumber] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('hosos_whatsapp_report_phone') || '+2349162622433';
    }
    return '+2349162622433';
  });
  const [isAutoSendEnabled, setIsAutoSendEnabled] = useState(true);

  const handleUpdateWhatsappNumber = (val: string) => {
    setWhatsappNumber(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem('hosos_whatsapp_report_phone', val);
    }
  };

  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '');

  const displayDateStr = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const flashReportText = `🏨 *OSIEKA RESORT & SUITES — DAILY FLASH REPORT*
📅 *Date:* ${displayDateStr} | *Close Time:* 02:00:00 AM WAT
👤 *Audited By:* ${activeStaff?.name || 'Administrator'} (${activeStaff?.role || 'AUDITOR'})

📊 *HOTEL OCCUPANCY & ROOMS*
• Rooms Occupied: ${metrics.occupiedRoomsCount} / ${metrics.totalRoomsCount} (${metrics.occupancyRate}%)
• ADR: ${formatNaira(metrics.adr)} | RevPAR: ${formatNaira(metrics.revPar)}
• Rooms Revenue: ${formatNaira(metrics.roomRevenue)} | Inflow: ${formatNaira(metrics.roomInflow)}

🍽️ *FOOD & BEVERAGE*
• Kitchen & Dining: ${formatNaira(metrics.kitchenRevenue)} (Inflow: ${formatNaira(metrics.kitchenInflow)})
• Main Bar & Drinks: ${formatNaira(metrics.barRevenue)} (Inflow: ${formatNaira(metrics.barInflow)})
• *Total F&B Revenue:* ${formatNaira(metrics.kitchenRevenue + metrics.barRevenue)}

💰 *TOTALS & INFLOW*
• *Gross Revenue:* ${formatNaira(metrics.grossRevenue)}
• *Total Inflow Collected:* ${formatNaira(metrics.totalInflow)}

☀️ *GREEN OFF-GRID SOLAR & BESS BATTERY (100% PURE SOLAR)*
• Status: 100% Solar Eco-Resort (Zero Diesel Burn)

✅ Night Audit Locked. Operating Shifts Closed. Ready for Day Rollover.`;

  const handleUpdateOwnerEmail = (val: string) => {
    setOwnerEmail(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem('hosos_owner_report_email', val);
    }
  };

  const handleManualFlashDispatch = async () => {
    setIsSendingFlash(true);
    try {
      const res = await fetch('/api/night-audit/flash-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffName: activeStaff?.name,
          recipientEmail: ownerEmail || undefined,
          whatsappPhone: whatsappNumber || undefined,
        }),
      });
      const data = await res.json();
      if (data.success) {
        showSuccess(
          'Flash Report Dispatched!',
          `Report logged & sent via: ${(data.deliveredVia || []).join(', ')}.`,
          'You can also send via WhatsApp Web using the green WhatsApp button.'
        );
      } else {
        showFailed('Dispatch Failed', data.error || 'Could not dispatch flash report.');
      }
    } catch (err: any) {
      showFailed('Network Error', err.message);
    } finally {
      setIsSendingFlash(false);
    }
  };

  const handleSendWhatsApp = () => {
    fetch('/api/night-audit/flash-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        staffName: activeStaff?.name,
        whatsappPhone: whatsappNumber || undefined,
      }),
    }).catch(() => {});
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(flashReportText)}`;
    window.open(waUrl, '_blank');
    showSuccess(
      'WhatsApp Flash Report Dispatched!',
      `Daily report forwarded to Super Admin at ${whatsappNumber}.`,
      'Flash report logged to audit trail and opened in WhatsApp.'
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '24px 0' }}>
      
      {/* Top Banner */}
      <div className="ent-card" style={{ padding: '20px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Moon size={24} color="var(--brand-primary)" />
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                End-of-Day Night Audit & Owner Flash Report Engine
              </h2>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.825rem', marginTop: '4px' }}>
              Automated 02:00:00 AM close. Posts room nightly rates, audits cash-up variance, and delivers WhatsApp summary to Super Admin.
            </p>
          </div>

          <button
            onClick={handleRunAudit}
            disabled={auditRunning}
            className="btn-primary"
          >
            <ShieldCheck size={16} />
            <span>{auditRunning ? 'Running Audit Steps...' : 'Execute Night Audit Close'}</span>
          </button>
        </div>
      </div>

      {auditCompleted && (
        <div className="ent-card" style={{ padding: '16px 20px', borderLeft: '4px solid var(--emerald-primary)', background: 'var(--emerald-bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--emerald-primary)', fontWeight: 700 }}>
            <CheckCircle2 size={20} />
            <span>Night Audit Completed Successfully by {activeStaff.name}! Operating Day Closed & Rolled to next business date.</span>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
      }}>
        <div className="ent-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            Occupancy Rate
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--brand-primary)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
            {metrics.occupancyRate}%
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            {metrics.occupiedRoomsCount} of {metrics.totalRoomsCount} available rooms occupied
          </div>
        </div>

        <div className="ent-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            ADR (Avg Daily Rate)
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
            {formatNaira(metrics.adr)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Across booked room inventory
          </div>
        </div>

        <div className="ent-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            RevPAR
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--emerald-primary)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
            {formatNaira(metrics.revPar)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Revenue Per Available Room
          </div>
        </div>

        <div className="ent-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
            Today Gross Revenue
          </div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '6px', fontFamily: 'var(--font-mono)' }}>
            {formatNaira(metrics.grossRevenue)}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--emerald-primary)', marginTop: '2px' }}>
            Inflow: {formatNaira(metrics.totalInflow)} • Rooms ({metrics.grossRevenue > 0 ? Math.round((metrics.roomRevenue / metrics.grossRevenue) * 100) : 0}%) • F&amp;B ({metrics.grossRevenue > 0 ? Math.round(((metrics.kitchenRevenue + metrics.barRevenue) / metrics.grossRevenue) * 100) : 0}%)
          </div>
        </div>
      </div>

      {/* WhatsApp Flash Preview to Resort Owner */}
      <div className="ent-card" style={{ padding: '24px', borderLeft: '4px solid var(--emerald-primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Send size={20} color="var(--emerald-primary)" />
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Automated WhatsApp Daily Flash Dispatch
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                Dispatches real-time summary to Superadmin / Owner every night upon rollover close
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isAutoSendEnabled}
                onChange={(e) => setIsAutoSendEnabled(e.target.checked)}
              />
              Auto-send on Audit Close
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-secondary)', padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>Email:</span>
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => handleUpdateOwnerEmail(e.target.value)}
                placeholder="owner@osiekaresort.ng"
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontWeight: 600,
                  fontSize: '0.8rem',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  width: '165px',
                }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-secondary)', padding: '6px 10px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>WhatsApp:</span>
              <input
                type="text"
                value={whatsappNumber}
                onChange={(e) => handleUpdateWhatsappNumber(e.target.value)}
                placeholder="+234..."
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontWeight: 800,
                  fontSize: '0.825rem',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  outline: 'none',
                  width: '130px',
                }}
              />
            </div>

            <button
              type="button"
              disabled={isSendingFlash}
              onClick={handleManualFlashDispatch}
              className="btn-secondary"
              style={{ gap: '6px', padding: '8px 14px', fontSize: '0.8rem' }}
            >
              <Send size={14} />
              <span>{isSendingFlash ? 'Sending...' : 'Send Report Now'}</span>
            </button>

            <button
              type="button"
              onClick={handleSendWhatsApp}
              className="btn-primary"
              style={{ backgroundColor: '#25D366', borderColor: '#25D366', color: '#FFFFFF', gap: '8px', padding: '8px 16px' }}
            >
              <Send size={15} />
              <span>Send WhatsApp Now</span>
            </button>
          </div>
        </div>

        <div style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)',
          padding: '20px',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.825rem',
          lineHeight: 1.6,
          color: 'var(--text-primary)',
          whiteSpace: 'pre-line',
        }}>
          {flashReportText}
        </div>
      </div>

    </div>
  );
}

