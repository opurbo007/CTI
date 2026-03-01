import { NextResponse } from 'next/server';
import { fetchNews } from '../../../lib/apis.js';

export const revalidate = 1800;

export async function GET() {
  const data = await fetchNews();
  return NextResponse.json({ success: true, data, count: data.length });
}
