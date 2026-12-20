import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Order } from '@/models/Order';
import { Folio } from '@/models/Folio';
import { Room } from '@/models/Room';
import { DailyOperationSheet } from '@/models/DailyOperationSheet';

export const dynamic = 'force-dynamic';

type RangeFilter = 'DAILY' | 'WEEKLY' | 'TIMELINE';
type DeptFilter = 'ALL' | 'ROOMS' | 'KITCHEN' | 'BAR';

function resolveDateBounds(range: RangeFilter, startDate?: string | null, endDate?: string | null) {
  const now = new Date();
  if (range === 'DAILY') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { start, end };
  }
  if (range === 'WEEKLY') {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }
  // TIMELINE: optional custom startDate / endDate, or all-time if omitted
  const start = startDate ? new Date(`${startDate}T00:00:00.000Z`) : null;
  const end = endDate ? new Date(`${endDate}T23:59:59.999Z`) : null;
  return { start, end };
}

function inDateBounds(dateVal: string | Date | undefined, start: Date | null, end: Date | null): boolean {
  if (!dateVal) return !start && !end;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return !start && !end;
  if (start && d < start) return false;
  if (end && d > end) return false;
  return true;
}

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const rangeParam = (searchParams.get('range') || 'TIMELINE').toUpperCase() as RangeFilter;
    const deptParam = (searchParams.get('department') || 'ALL').toUpperCase() as DeptFilter;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const range: RangeFilter = ['DAILY', 'WEEKLY', 'TIMELINE'].includes(rangeParam) ? rangeParam : 'TIMELINE';
    const department: DeptFilter = ['ALL', 'ROOMS', 'KITCHEN', 'BAR'].includes(deptParam) ? deptParam : 'ALL';

    const { start, end } = resolveDateBounds(range, startDate, endDate);

    const [rooms, orders, folios, sheets] = await Promise.all([
      Room.find().lean(),
      Order.find({ status: { $ne: 'VOIDED' } }).sort({ createdAt: -1 }).lean(),
      Folio.find().sort({ createdAt: -1 }).lean(),
      DailyOperationSheet.find().sort({ date: -1 }).limit(30).lean(),
    ]);

    const totalRoomsCount = rooms.length;
    const occupiedRoomsCount = rooms.filter((r: any) => r.status === 'OCCUPIED').length;
    const occupancyPct = totalRoomsCount > 0 ? Math.round((occupiedRoomsCount / totalRoomsCount) * 100) : 0;

    // Department accumulators
    const deptStats: Record<'ROOMS' | 'KITCHEN' | 'BAR', { revenue: number; inflow: number; quantity: number }> = {
      ROOMS: { revenue: 0, inflow: 0, quantity: 0 },
      KITCHEN: { revenue: 0, inflow: 0, quantity: 0 },
      BAR: { revenue: 0, inflow: 0, quantity: 0 },
    };

    interface PurchaseHistoryEntry {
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

    const history: PurchaseHistoryEntry[] = [];
    const itemMap = new Map<
      string,
      {
        key: string;
        itemName: string;
        department: 'ROOMS' | 'KITCHEN' | 'BAR';
        totalQuantity: number;
        revenue: number;
        inflow: number;
        purchaseCount: number;
        lastPurchasedAt: string;
      }
    >();

    const recordItemAgg = (
      dept: 'ROOMS' | 'KITCHEN' | 'BAR',
      itemName: string,
      qty: number,
      rev: number,
      inflow: number,
      ts: string
    ) => {
      const key = `${dept}::${itemName.toLowerCase()}`;
      const existing = itemMap.get(key);
      if (existing) {
        existing.totalQuantity += qty;
        existing.revenue += rev;
        existing.inflow += inflow;
        existing.purchaseCount += 1;
        if (new Date(ts) > new Date(existing.lastPurchasedAt)) {
          existing.lastPurchasedAt = ts;
        }
      } else {
        itemMap.set(key, {
          key,
          itemName,
          department: dept,
          totalQuantity: qty,
          revenue: rev,
          inflow: inflow,
          purchaseCount: 1,
          lastPurchasedAt: ts,
        });
      }
    };

    // 1. Process Kitchen & Bar Orders
    for (const order of orders as any[]) {
      const ts = order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString();
      if (!inDateBounds(ts, start, end)) continue;

      const orderItems = Array.isArray(order.items) ? order.items : [];
      const orderSubtotal = Number(order.subtotal) || 0;
      const orderTotal = Number(order.total) || orderSubtotal;
      const isDirectPaid = !order.chargeToRoom || order.status === 'PAID';

      orderItems.forEach((item: any, idx: number) => {
        const station: 'KITCHEN' | 'BAR' =
          item.station === 'BAR' || order.outlet === 'MAIN_BAR' ? 'BAR' : 'KITCHEN';
        const qty = Number(item.quantity) || 1;
        const lineSubtotal = Number(item.subtotal) || qty * (Number(item.unitPrice) || 0);
        // Pro-rate total (including VAT/consumption tax) to line item
        const ratio = orderSubtotal > 0 ? lineSubtotal / orderSubtotal : 1 / Math.max(1, orderItems.length);
        const lineRevenue = Math.round(orderTotal * ratio);
        const lineInflow = isDirectPaid ? lineRevenue : 0;

        deptStats[station].revenue += lineRevenue;
        deptStats[station].inflow += lineInflow;
        deptStats[station].quantity += qty;

        recordItemAgg(station, item.name, qty, lineRevenue, lineInflow, ts);

        history.push({
          id: `${String(order._id)}-${idx}`,
          sourceType: 'ORDER',
          sourceId: String(order._id),
          refNumber: order.orderNumber,
          department: station,
          itemName: item.name,
          quantity: qty,
          unitPrice: Number(item.unitPrice) || 0,
          revenue: lineRevenue,
          inflow: lineInflow,
          roomNumber: order.roomNumber,
          actorName: order.waiterName || 'POS Staff',
          timestamp: ts,
          status: order.status,
        });
      });
    }

    // 2. Process Room Folios (Room charges & Room payments)
    for (const folio of folios as any[]) {
      const folioTs = folio.checkInDate || (folio.createdAt ? new Date(folio.createdAt).toISOString() : new Date().toISOString());
      if (!inDateBounds(folioTs, start, end)) continue;

      const roomCharges = (folio.charges || []).filter((c: any) => c.category === 'ROOM_RATE');
      const roomRevenue = roomCharges.reduce((s: number, c: any) => s + (Number(c.amount) || 0), 0);
      const totalPayments = (folio.payments || []).reduce((s: number, p: any) => s + (Number(p.amount) || 0), 0);
      const nightsQty = Math.max(1, roomCharges.length);

      if (roomRevenue > 0 || totalPayments > 0) {
        deptStats.ROOMS.revenue += roomRevenue;
        deptStats.ROOMS.inflow += totalPayments;
        deptStats.ROOMS.quantity += nightsQty;

        const roomLabel = `Room #${folio.roomNumber} Accommodation`;
        recordItemAgg('ROOMS', roomLabel, nightsQty, roomRevenue, totalPayments, folioTs);

        history.push({
          id: `folio-${String(folio._id)}`,
          sourceType: 'FOLIO',
          sourceId: String(folio._id),
          refNumber: folio.folioNumber,
          department: 'ROOMS',
          itemName: `${roomLabel} (${folio.guestName})`,
          quantity: nightsQty,
          unitPrice: nightsQty > 0 ? Math.round(roomRevenue / nightsQty) : roomRevenue,
          revenue: roomRevenue,
          inflow: totalPayments,
          roomNumber: folio.roomNumber,
          actorName: folio.guestName,
          timestamp: folioTs,
          status: folio.status,
        });
      }
    }

    const totalRevenue = deptStats.ROOMS.revenue + deptStats.KITCHEN.revenue + deptStats.BAR.revenue;
    const totalInflow = deptStats.ROOMS.inflow + deptStats.KITCHEN.inflow + deptStats.BAR.inflow;

    const adr = occupiedRoomsCount > 0 ? Math.round(deptStats.ROOMS.revenue / occupiedRoomsCount) : 0;
    const revPar = totalRoomsCount > 0 ? Math.round(deptStats.ROOMS.revenue / totalRoomsCount) : 0;

    // Filter history and itemBreakdown by selected department
    const filteredHistory = history
      .filter((h) => (department === 'ALL' ? true : h.department === department))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const filteredItems = Array.from(itemMap.values())
      .filter((it) => (department === 'ALL' ? true : it.department === department))
      .sort((a, b) => b.revenue - a.revenue);

    return NextResponse.json({
      success: true,
      range,
      department,
      summary: {
        totalRevenue,
        totalInflow,
        occupancyPct,
        occupiedRoomsCount,
        totalRoomsCount,
        adr,
        revPar,
        departments: [
          {
            key: 'ROOMS',
            name: 'Rooms & Suites',
            revenue: deptStats.ROOMS.revenue,
            inflow: deptStats.ROOMS.inflow,
            quantity: deptStats.ROOMS.quantity,
            pct: totalRevenue > 0 ? Math.round((deptStats.ROOMS.revenue / totalRevenue) * 100) : 0,
            color: 'var(--brand-primary)',
          },
          {
            key: 'KITCHEN',
            name: 'Kitchen & Dining',
            revenue: deptStats.KITCHEN.revenue,
            inflow: deptStats.KITCHEN.inflow,
            quantity: deptStats.KITCHEN.quantity,
            pct: totalRevenue > 0 ? Math.round((deptStats.KITCHEN.revenue / totalRevenue) * 100) : 0,
            color: 'var(--emerald-primary)',
          },
          {
            key: 'BAR',
            name: 'Bar & Lounge',
            revenue: deptStats.BAR.revenue,
            inflow: deptStats.BAR.inflow,
            quantity: deptStats.BAR.quantity,
            pct: totalRevenue > 0 ? Math.round((deptStats.BAR.revenue / totalRevenue) * 100) : 0,
            color: 'var(--amber-primary)',
          },
        ],
      },
      itemBreakdown: filteredItems,
      purchaseHistory: filteredHistory,
      sheets,
    });
  } catch (err: any) {
    console.error('Error generating dashboard report:', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
