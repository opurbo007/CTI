import { NextResponse } from 'next/server';
import { fetchMarketData, fetchEtfEstimate, fetchNews, fetchFearGreed, computeBias } from '../../../lib/apis.js';

export const revalidate = 3600;

export async function GET() {
  const [market, etfFlows, news, fearGreed] = await Promise.all([
    fetchMarketData(), fetchEtfEstimate(), fetchNews(), fetchFearGreed(),
  ]);

  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  const highImpactNews = news.filter(
    n => n.impact === 'High' && new Date(n.publishedAt).getTime() >= oneHourAgo
  );

  const btcFlow = etfFlows.find(f => f.asset === 'BTC')?.flowUSD ?? 0;
  const ethFlow = etfFlows.find(f => f.asset === 'ETH')?.flowUSD ?? 0;

  const bias = computeBias({
    btcFlow, ethFlow,
    btcChange24h: market.btcChange24h,
    fearGreed: fearGreed.current,
    highImpactNews,
  });

  return NextResponse.json({ success: true, data: { ...bias, fearGreed: fearGreed.current } });
}
