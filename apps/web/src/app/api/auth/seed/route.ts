import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error:
        'Database seeding is disabled. All rooms, staff, menu items, and services are managed directly from the Admin CRM.',
    },
    { status: 403 }
  );
}
