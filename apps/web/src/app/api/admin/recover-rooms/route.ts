import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Room } from '@/models/Room';
import { Folio } from '@/models/Folio';
import { Order } from '@/models/Order';
import { AuditLog } from '@/models/AuditLog';
import { getSessionFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const DUMMY_ROOM_REGEX = /^Block\s+[A-C]\d+\s+Room\s+\d+$/i;

function isAuthorizedAdmin(req: NextRequest): boolean {
  const session = getSessionFromRequest(req);
  const { searchParams } = new URL(req.url);
  const role = (session?.role || searchParams.get('role') || '').toUpperCase();
  return ['SUPERADMIN', 'OWNER', 'ADMIN'].includes(role);
}

/**
 * GET /api/admin/recover-rooms
 * Inspects current MongoDB rooms, open folios, orders, and audit logs to help
 * diagnose and restore customer-edited rooms and live transactions.
 */
export async function GET(req: NextRequest) {
  try {
    if (!isAuthorizedAdmin(req)) {
      return NextResponse.json({ success: false, error: 'Admin authorization required.' }, { status: 403 });
    }

    await connectToDatabase();

    const [rooms, openFolios, allFoliosCount, ordersCount, roomEditLogs, checkInLogs] = await Promise.all([
      Room.find().sort({ roomNumber: 1 }).lean(),
      Folio.find({ status: 'OPEN' }).lean(),
      Folio.countDocuments(),
      Order.countDocuments(),
      AuditLog.find({ headline: /Room Settings Updated|New Room Created|Check-In/i })
        .sort({ timestamp: -1 })
        .limit(100)
        .lean(),
      AuditLog.find({ category: 'OCCUPANCY' }).sort({ timestamp: -1 }).limit(100).lean(),
    ]);

    const dummyRooms = rooms.filter((r: any) => DUMMY_ROOM_REGEX.test(r.roomNumber || ''));
    const customRooms = rooms.filter((r: any) => !DUMMY_ROOM_REGEX.test(r.roomNumber || ''));

    return NextResponse.json({
      success: true,
      counts: {
        totalRooms: rooms.length,
        dummyBlockRooms: dummyRooms.length,
        customEditedRooms: customRooms.length,
        openFolios: openFolios.length,
        totalFolios: allFoliosCount,
        totalOrders: ordersCount,
      },
      customRooms: customRooms.map((r: any) => ({
        roomNumber: r.roomNumber,
        roomTypeName: r.roomTypeName,
        rackRatePerNight: r.rackRatePerNight,
        status: r.status,
        currentGuestName: r.currentGuestName,
        currentFolioId: r.currentFolioId,
      })),
      dummyRoomNames: dummyRooms.map((r: any) => r.roomNumber),
      openFolios: openFolios.map((f: any) => ({
        folioNumber: f.folioNumber,
        roomNumber: f.roomNumber,
        guestName: f.guestName,
        totalCharges: f.totalCharges,
        totalPayments: f.totalPayments,
        balance: f.balance,
      })),
      recentRoomAndOccupancyLogs: [...roomEditLogs, ...checkInLogs].slice(0, 50),
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/admin/recover-rooms
 * - action: 'PURGE_DUMMY_ROOMS' -> safely deletes un-occupied Block A1..C4 dummy rooms that have no open folios
 * - action: 'REBUILD_FROM_FOLIOS' -> restores OCCUPIED status, guestName, and folioId on rooms from OPEN folios
 */
export async function POST(req: NextRequest) {
  try {
    if (!isAuthorizedAdmin(req)) {
      return NextResponse.json({ success: false, error: 'Admin authorization required.' }, { status: 403 });
    }

    await connectToDatabase();
    const body = await req.json();
    const action = body.action;

    if (action === 'PURGE_DUMMY_ROOMS') {
      const openFolios = await Folio.find({ status: 'OPEN' }).lean();
      const protectedRooms = new Set(openFolios.map((f: any) => f.roomNumber));
      const candidates = await Room.find({ roomNumber: DUMMY_ROOM_REGEX }).lean();
      const toDelete = candidates
        .filter((r: any) => !protectedRooms.has(r.roomNumber) && r.status !== 'OCCUPIED')
        .map((r: any) => r._id);

      const delResult = await Room.deleteMany({ _id: { $in: toDelete } });
      return NextResponse.json({
        success: true,
        deletedDummyRooms: delResult.deletedCount || 0,
      });
    }

    if (action === 'REBUILD_FROM_FOLIOS') {
      const openFolios = await Folio.find({ status: 'OPEN' }).lean();
      let restoredCount = 0;

      for (const f of openFolios as any[]) {
        const updated = await Room.updateOne(
          { roomNumber: f.roomNumber },
          {
            $set: {
              status: 'OCCUPIED',
              currentGuestName: f.guestName,
              currentFolioId: f.folioNumber,
            },
          }
        );
        if (updated.modifiedCount > 0) restoredCount++;
      }

      return NextResponse.json({
        success: true,
        restoredRoomsFromOpenFolios: restoredCount,
      });
    }

    return NextResponse.json({ success: false, error: 'Unknown action.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
