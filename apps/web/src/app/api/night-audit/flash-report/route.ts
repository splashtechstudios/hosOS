import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Room } from '@/models/Room';
import { Order } from '@/models/Order';
import { Folio } from '@/models/Folio';
import { AuditLog } from '@/models/AuditLog';
import { NightAuditRecord } from '@/models/NightAuditRecord';
import { getSessionFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function formatNaira(amount: number): string {
  return `₦${Math.round(amount || 0).toLocaleString('en-NG')}`;
}

async function buildAndDispatchFlashReport(options: {
  triggeredBy: string;
  mode: 'AUTO' | 'MANUAL';
  recipientEmail?: string;
  whatsappPhone?: string;
}) {
  await connectToDatabase();

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  const [rooms, orders, folios, lastAudit] = await Promise.all([
    Room.find().lean(),
    Order.find({ status: { $ne: 'VOIDED' }, createdAt: { $gte: startOfDay } }).lean(),
    Folio.find().lean(),
    NightAuditRecord.findOne().sort({ executedAt: -1 }).lean(),
  ]);

  const totalRoomsCount = rooms.length;
  const occupiedRooms = rooms.filter((r: any) => r.status === 'OCCUPIED');
  const occupiedRoomsCount = occupiedRooms.length;
  const occupancyRate =
    totalRoomsCount > 0 ? ((occupiedRoomsCount / totalRoomsCount) * 100).toFixed(1) : '0.0';

  // Rooms revenue & inflow (today's check-ins / payments)
  let roomRevenue = 0;
  let roomInflow = 0;
  let cashTotal = 0;
  let posTotal = 0;
  let transferTotal = 0;

  for (const f of folios as any[]) {
    const fDate = f.checkInDate ? String(f.checkInDate).slice(0, 10) : '';
    if (fDate === todayStr) {
      const roomChg = (f.charges || [])
        .filter((c: any) => c.category === 'ROOM_RATE')
        .reduce((s: number, c: any) => s + (Number(c.amount) || 0), 0);
      roomRevenue += roomChg;
    }
    for (const p of f.payments || []) {
      const pDate = p.receivedAt ? String(p.receivedAt).slice(0, 10) : '';
      if (pDate === todayStr) {
        const amt = Number(p.amount) || 0;
        roomInflow += amt;
        if (p.method === 'CASH') cashTotal += amt;
        else if (p.method === 'BANK_TRANSFER') transferTotal += amt;
        else posTotal += amt;
      }
    }
  }

  // Kitchen & Bar revenue & inflow
  let kitchenRevenue = 0;
  let kitchenInflow = 0;
  let barRevenue = 0;
  let barInflow = 0;

  for (const o of orders as any[]) {
    const orderSubtotal = Number(o.subtotal) || 0;
    const orderTotal = Number(o.total) || orderSubtotal;
    const isDirectPaid = !o.chargeToRoom || o.status === 'PAID';
    const items = Array.isArray(o.items) ? o.items : [];

    for (const item of items) {
      const station = item.station === 'BAR' || o.outlet === 'MAIN_BAR' ? 'BAR' : 'KITCHEN';
      const lineSub = Number(item.subtotal) || (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0);
      const ratio = orderSubtotal > 0 ? lineSub / orderSubtotal : 1 / Math.max(1, items.length);
      const lineRev = Math.round(orderTotal * ratio);

      if (station === 'BAR') {
        barRevenue += lineRev;
        if (isDirectPaid) barInflow += lineRev;
      } else {
        kitchenRevenue += lineRev;
        if (isDirectPaid) kitchenInflow += lineRev;
      }
    }
  }

  const totalRevenue = roomRevenue + kitchenRevenue + barRevenue;
  const totalInflow = roomInflow + kitchenInflow + barInflow;
  const adr = occupiedRoomsCount > 0 ? Math.round(roomRevenue / occupiedRoomsCount) : 0;
  const revPar = totalRoomsCount > 0 ? Math.round(roomRevenue / totalRoomsCount) : 0;

  const displayDateStr = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const reportText = `🏨 *OSIEKA RESORT & SUITES — DAILY FLASH REPORT*
📅 *Date:* ${displayDateStr} (${options.mode})
👤 *Triggered By:* ${options.triggeredBy}

📊 *HOTEL OCCUPANCY & ROOMS*
• Rooms Occupied: ${occupiedRoomsCount} / ${totalRoomsCount} (${occupancyRate}%)
• ADR: ${formatNaira(adr)} | RevPAR: ${formatNaira(revPar)}
• Rooms Revenue: ${formatNaira(roomRevenue)} | Inflow: ${formatNaira(roomInflow)}

🍽️ *FOOD & BEVERAGE*
• Kitchen & Dining: ${formatNaira(kitchenRevenue)} (Inflow: ${formatNaira(kitchenInflow)})
• Main Bar & Drinks: ${formatNaira(barRevenue)} (Inflow: ${formatNaira(barInflow)})

💰 *TOTALS & COLLECTIONS*
• *Total Revenue:* ${formatNaira(totalRevenue)}
• *Total Inflow Collected:* ${formatNaira(totalInflow)}
• Room Cash: ${formatNaira(cashTotal)} | POS: ${formatNaira(posTotal)} | Transfer: ${formatNaira(transferTotal)}

✅ Last Night Audit Business Date: ${lastAudit?.nextBusinessDate || todayStr}`;

  const deliveredVia: string[] = ['AUDIT_LOG'];
  const emailTarget = options.recipientEmail || process.env.OWNER_REPORT_EMAIL;
  const resendKey = process.env.RESEND_API_KEY;

  if (resendKey && emailTarget) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
          to: [emailTarget],
          subject: `Osieka Resort Daily Flash Report — ${todayStr}`,
          text: reportText.replace(/\*/g, ''),
          html: `<div style="font-family:monospace,sans-serif;white-space:pre-wrap;line-height:1.6;">${reportText
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\*(.*?)\*/g, '<strong>$1</strong>')}</div>`,
        }),
      });
      if (emailRes.ok) {
        deliveredVia.push(`EMAIL:${emailTarget}`);
      }
    } catch (e) {
      console.warn('Email flash dispatch failed:', e);
    }
  }

  const waToken = process.env.WHATSAPP_CLOUD_TOKEN;
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const waTarget = (options.whatsappPhone || process.env.OWNER_WHATSAPP_PHONE || '').replace(/[^0-9]/g, '');

  if (waToken && waPhoneId && waTarget) {
    try {
      const waRes = await fetch(`https://graph.facebook.com/v18.0/${waPhoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${waToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: waTarget,
          type: 'text',
          text: { body: reportText },
        }),
      });
      if (waRes.ok) {
        deliveredVia.push(`WHATSAPP_API:${waTarget}`);
      }
    } catch (e) {
      console.warn('WhatsApp Cloud API dispatch failed:', e);
    }
  }

  await AuditLog.create({
    roomNumber: 'RESORT-HQ',
    category: 'SYSTEM',
    headline: `End-of-Day Flash Report Dispatched (${options.mode})`,
    details: `Revenue: ${formatNaira(totalRevenue)} | Inflow: ${formatNaira(totalInflow)} | Channels: ${deliveredVia.join(', ')}`,
    amount: totalInflow,
    actor: {
      staffId: options.mode === 'AUTO' ? 'cron-scheduler' : 'staff-admin',
      staffName: options.triggeredBy,
      role: 'SUPERADMIN',
    },
    timestamp: now.toISOString(),
  });

  return {
    success: true,
    mode: options.mode,
    deliveredVia,
    reportText,
    metrics: {
      totalRevenue,
      totalInflow,
      roomRevenue,
      roomInflow,
      kitchenRevenue,
      kitchenInflow,
      barRevenue,
      barInflow,
      occupancyRate,
      occupiedRoomsCount,
      totalRoomsCount,
    },
  };
}

// Scheduled / Automated Cron Trigger (Render Cron Job or Vercel Cron)
export async function GET(req: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    const authHeader = req.headers.get('authorization') || '';
    const { searchParams } = new URL(req.url);
    const querySecret = searchParams.get('secret') || '';

    if (cronSecret && authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
      return NextResponse.json({ success: false, error: 'Unauthorized cron trigger.' }, { status: 401 });
    }

    const result = await buildAndDispatchFlashReport({
      triggeredBy: 'Automated Nightly Schedule',
      mode: 'AUTO',
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Auto flash report error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// Manual Trigger from Admin / Night Audit UI
export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const triggeredBy = session?.name || body.staffName || 'Administrator';

    const result = await buildAndDispatchFlashReport({
      triggeredBy,
      mode: 'MANUAL',
      recipientEmail: body.recipientEmail,
      whatsappPhone: body.whatsappPhone,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Manual flash report error:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
