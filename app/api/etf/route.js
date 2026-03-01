import { NextResponse } from 'next/server';
import { fetchEtfEstimate } from '../../../lib/apis.js';

export const revalidate = 3600;

export async function GET() {
  const data = await fetchEtfEstimate();
  return NextResponse.json({ success: true, data });
}
