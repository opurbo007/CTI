import { NextResponse } from 'next/server';
import { fetchMarketData } from '../../../lib/apis.js';

export const revalidate = 3600;

export async function GET() {
  const data = await fetchMarketData();
  return NextResponse.json({ success: true, data });
}
