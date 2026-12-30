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

    if (action === 'RESTORE_FROM_AUDIT_LOGS') {
      const logs = await AuditLog.find({
        category: { $in: ['OCCUPANCY', 'SERVICE'] },
      })
        .sort({ timestamp: 1, createdAt: 1 })
        .lean();

      const roomState = new Map<
        string,
        {
          roomNumber: string;
          status: string;
          currentGuestName?: string;
          currentFolioId?: string;
          rackRatePerNight?: number;
          roomTypeName?: string;
        }
      >();

      for (const log of logs as any[]) {
        const roomNumber = String(log.roomNumber || '').trim();
        if (!roomNumber || ['RESORT', 'RESORT-HQ', 'ACCOUNTS-AUDIT', 'GENERAL_EXPENSE'].includes(roomNumber)) {
          continue;
        }

        const current = roomState.get(roomNumber) || {
          roomNumber,
          status: 'VACANT_CLEAN',
        };

        const headline = String(log.headline || '');
        const details = String(log.details || '');

        if (/Room Settings Updated/i.test(headline)) {
          const rateMatch = details.match(/Rate=₦([\d,]+)/);
          const tierMatch = details.match(/Tier="([^"]+)"/);
          if (rateMatch) current.rackRatePerNight = Number(rateMatch[1].replace(/,/g, ''));
          if (tierMatch) current.roomTypeName = tierMatch[1];
        } else if (/Guest Check-In Activated/i.test(headline)) {
          current.status = 'OCCUPIED';
          current.currentGuestName = log.meta?.guestName || undefined;
          current.currentFolioId = log.meta?.folioNumber || undefined;
        } else if (/Guest Check-Out/i.test(headline)) {
          current.status = 'VACANT_DIRTY';
          current.currentGuestName = undefined;
          current.currentFolioId = undefined;
        } else if (/Room Status Transitioned/i.test(headline)) {
          const newStatus = log.meta?.newStatus || (headline.match(/→\s*([A-Z_]+)/) || [])[1];
          if (newStatus) current.status = newStatus;
          if (newStatus === 'VACANT_CLEAN' || newStatus === 'VACANT_DIRTY') {
            current.currentGuestName = undefined;
            current.currentFolioId = undefined;
          }
        }

        roomState.set(roomNumber, current);
      }

      let restoredRooms = 0;
      for (const state of Array.from(roomState.values())) {
        const updateSet: Record<string, any> = {
          status: state.status,
          currentGuestName: state.currentGuestName,
          currentFolioId: state.currentFolioId,
        };
        if (state.rackRatePerNight !== undefined) {
          updateSet.rackRatePerNight = state.rackRatePerNight;
        }
        if (state.roomTypeName) {
          updateSet.roomTypeName = state.roomTypeName;
        }

        await Room.findOneAndUpdate(
          { roomNumber: state.roomNumber },
          {
            $set: updateSet,
            $setOnInsert: {
              roomNumber: state.roomNumber,
              roomTypeName: state.roomTypeName || 'Standard Room',
              rackRatePerNight: state.rackRatePerNight || 10000,
              floor: 1,
              amenities: [],
            },
          },
          { upsert: true }
        );
        restoredRooms++;
      }

      return NextResponse.json({
        success: true,
        restoredRooms,
        occupiedRooms: Array.from(roomState.values())
          .filter((r) => r.status === 'OCCUPIED')
          .map((r) => ({ roomNumber: r.roomNumber, guest: r.currentGuestName, folio: r.currentFolioId })),
      });
    }

    if (action === 'RESTORE_SINGLE_LOG') {
      const logId = body.logId;
      if (!logId) {
        return NextResponse.json({ success: false, error: 'logId is required.' }, { status: 400 });
      }

      const log: any = await AuditLog.findById(logId).lean();
      if (!log) {
        return NextResponse.json({ success: false, error: 'Audit log entry not found.' }, { status: 404 });
      }

      const roomNumber = String(log.roomNumber || '').trim();
      if (!roomNumber || ['RESORT', 'RESORT-HQ', 'ACCOUNTS-AUDIT', 'GENERAL_EXPENSE'].includes(roomNumber)) {
        return NextResponse.json(
          { success: false, error: 'This audit entry does not target a specific room.' },
          { status: 400 }
        );
      }

      const headline = String(log.headline || '');
      const details = String(log.details || '');
      const updateSet: Record<string, any> = {};
      let summary = '';

      if (/Room Settings Updated|New Room Created|Room Metadata Updated/i.test(headline)) {
        const rateMatch = details.match(/Rate=₦([\d,]+)/);
        const tierMatch = details.match(/Tier="([^"]+)"/);
        if (rateMatch) updateSet.rackRatePerNight = Number(rateMatch[1].replace(/,/g, ''));
        if (tierMatch) updateSet.roomTypeName = tierMatch[1];
        if (log.meta?.rackRatePerNight) updateSet.rackRatePerNight = Number(log.meta.rackRatePerNight);
        if (log.meta?.roomTypeName) updateSet.roomTypeName = log.meta.roomTypeName;
        if (log.meta?.customName) updateSet.customName = log.meta.customName;
        if (log.meta?.amenities) updateSet.amenities = log.meta.amenities;
        summary = `Restored room settings for ${roomNumber}`;
      } else if (/Guest Check-In Activated/i.test(headline)) {
        updateSet.status = 'OCCUPIED';
        if (log.meta?.guestName) updateSet.currentGuestName = log.meta.guestName;
        if (log.meta?.folioNumber) updateSet.currentFolioId = log.meta.folioNumber;
        summary = `Restored OCCUPIED check-in state for ${roomNumber}${log.meta?.guestName ? ` (${log.meta.guestName})` : ''}`;
      } else if (/Guest Check-Out/i.test(headline)) {
        updateSet.status = 'VACANT_DIRTY';
        updateSet.currentGuestName = undefined;
        updateSet.currentFolioId = undefined;
        summary = `Restored VACANT_DIRTY post-checkout state for ${roomNumber}`;
      } else if (/Room Status Transitioned/i.test(headline)) {
        const newStatus = log.meta?.newStatus || (headline.match(/→\s*([A-Z_]+)/) || [])[1];
        if (newStatus) updateSet.status = newStatus;
        if (newStatus === 'VACANT_CLEAN' || newStatus === 'VACANT_DIRTY') {
          updateSet.currentGuestName = undefined;
          updateSet.currentFolioId = undefined;
        }
        summary = `Restored status ${newStatus || ''} for ${roomNumber}`;
      } else {
        return NextResponse.json(
          { success: false, error: 'This log entry type cannot be automatically restored.' },
          { status: 400 }
        );
      }

      await Room.findOneAndUpdate(
        { roomNumber },
        {
          $set: updateSet,
          $setOnInsert: {
            roomNumber,
            roomTypeName: updateSet.roomTypeName || 'Standard Room',
            rackRatePerNight: updateSet.rackRatePerNight || 10000,
            floor: 1,
            amenities: [],
          },
        },
        { upsert: true }
      );

      return NextResponse.json({
        success: true,
        message: summary,
        roomNumber,
        applied: updateSet,
      });
    }

    return NextResponse.json({ success: false, error: 'Unknown action.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
