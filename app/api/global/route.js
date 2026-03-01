import { NextResponse } from 'next/server';
import { fetchGlobalStats, fetchFearGreed, fetchTrending } from '../../../lib/apis.js';

export const revalidate = 3600;

export async function GET() {
  const [stats, fearGreed, trending] = await Promise.all([fetchGlobalStats(), fetchFearGreed(), fetchTrending()]);
  return NextResponse.json({ success: true, data: { ...stats, fearGreed, trending } });
}
