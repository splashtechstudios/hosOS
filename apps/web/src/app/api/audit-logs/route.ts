import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { AuditLog } from '@/models/AuditLog';
import { getSessionFromRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const category = (searchParams.get('category') || 'ALL').toUpperCase();
    const search = (searchParams.get('search') || '').trim();
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = Math.min(500, Math.max(10, Number(searchParams.get('limit')) || 200));

    const filter: Record<string, any> = {};

    if (category && category !== 'ALL') {
      filter.category = category;
    }

    if (startDate || endDate) {
      filter.timestamp = {};
      if (startDate) filter.timestamp.$gte = `${startDate}T00:00:00.000Z`;
      if (endDate) filter.timestamp.$lte = `${endDate}T23:59:59.999Z`;
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { headline: regex },
        { details: regex },
        { roomNumber: regex },
        { 'actor.staffName': regex },
        { 'actor.role': regex },
      ];
    }

    const logs = await AuditLog.find(filter)
      .sort({ timestamp: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      logs: logs.map((l: any) => ({
        id: String(l._id),
        timestamp: l.timestamp || (l.createdAt ? new Date(l.createdAt).toISOString() : new Date().toISOString()),
        category: l.category || 'SYSTEM',
        roomNumber: l.roomNumber || 'RESORT',
        headline: l.headline,
        details: l.details,
        amount: l.amount,
        actor: {
          staffId: l.actor?.staffId || 'system',
          staffName: l.actor?.staffName || 'System',
          role: l.actor?.role || 'STAFF',
        },
        meta: l.meta,
      })),
    });
  } catch (error: any) {
    console.error('Error fetching system audit logs:', error);
    return NextResponse.json({ success: false, error: error.message, logs: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = getSessionFromRequest(req);
    const body = await req.json();
    const { category = 'SYSTEM', roomNumber = 'RESORT-HQ', headline, details, amount, actor, meta } = body;

    if (!headline || !details) {
      return NextResponse.json({ success: false, error: 'headline and details are required' }, { status: 400 });
    }

    await connectToDatabase();
    const created = await AuditLog.create({
      roomNumber,
      category,
      headline,
      details,
      amount: amount !== undefined ? Number(amount) : undefined,
      actor: {
        staffId: session?.userId || actor?.staffId || 'staff-user',
        staffName: session?.name || actor?.staffName || 'Staff User',
        role: session?.role || actor?.role || 'STAFF',
      },
      meta,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, log: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
