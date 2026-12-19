import { NextResponse, NextRequest } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { InventoryItem } from '@/models/InventoryItem';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectToDatabase();
    const items = await InventoryItem.find().sort({ category: 1, name: 1 });
    return NextResponse.json({ success: true, items });
  } catch (error: any) {
    console.error('MongoDB query failed in /api/inventory:', error.message);
    return NextResponse.json(
      { success: false, error: 'Unable to load inventory from database.', items: [] },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectToDatabase();
    const { sku, deltaQuantity, newQuantity, unitCost, notes } = await req.json();

    if (!sku) {
      return NextResponse.json({ success: false, error: 'SKU is required' }, { status: 400 });
    }

    const item = await InventoryItem.findOne({ sku });
    if (!item) {
      return NextResponse.json({ success: false, error: 'Inventory item not found' }, { status: 404 });
    }

    if (deltaQuantity !== undefined) {
      item.quantityOnHand += Number(deltaQuantity);
    } else if (newQuantity !== undefined) {
      item.quantityOnHand = Number(newQuantity);
    }

    if (unitCost !== undefined) {
      item.unitCost = Number(unitCost);
    }

    item.lastRestockedAt = new Date().toISOString();
    await item.save();

    return NextResponse.json({
      success: true,
      message: `Stock updated for ${item.name}. New On-Hand: ${item.quantityOnHand} ${item.unit}.`,
      item,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
