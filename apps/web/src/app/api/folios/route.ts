import { NextResponse, NextRequest } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Folio } from '@/models/Folio';
import { AuditLog } from '@/models/AuditLog';
import { getSessionFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const roomNumber = searchParams.get('roomNumber');

    if (roomNumber) {
      const folio = await Folio.findOne({ roomNumber, status: 'OPEN' });
      return NextResponse.json({ success: true, folio });
    }

    const folios = await Folio.find({ status: 'OPEN' }).sort({ roomNumber: 1 });
    return NextResponse.json({ success: true, folios });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const folioNumber = searchParams.get('folioNumber');
    const role = (session?.role || searchParams.get('role') || '').toUpperCase();

    if (role !== 'SUPERADMIN' && role !== 'OWNER' && role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only Superadmin/Admin can delete folio records.' },
        { status: 403 }
      );
    }

    if (!id && !folioNumber) {
      return NextResponse.json(
        { success: false, error: 'Folio id or folioNumber is required.' },
        { status: 400 }
      );
    }

    await connectToDatabase();
    let deleted = null;
    if (id) {
      try {
        deleted = await Folio.findByIdAndDelete(id);
      } catch (_) {}
    }
    if (!deleted && folioNumber) {
      deleted = await Folio.findOneAndDelete({ folioNumber });
    }

    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Folio not found.' }, { status: 404 });
    }

    try {
      await AuditLog.create({
        roomNumber: deleted.roomNumber || 'FRONT-DESK',
        category: 'SYSTEM',
        headline: `Guest Folio Deleted (#${deleted.folioNumber})`,
        details: `Folio #${deleted.folioNumber} for ${deleted.guestName} deleted by ${session?.name || 'Administrator'}.`,
        amount: deleted.totalCharges,
        actor: {
          staffId: session?.userId || 'admin-action',
          staffName: session?.name || 'Administrator',
          role: role || 'SUPERADMIN',
        },
        timestamp: new Date().toISOString(),
      });
    } catch (_) {}

    return NextResponse.json({
      success: true,
      message: `Folio #${deleted.folioNumber} deleted.`,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
