/**
 * lib/apis.js — All free APIs, zero keys required
 *
 * News sources (RSS — server-side parse, no CORS issues):
 *   • CoinDesk    https://www.coindesk.com/arc/outboundfeeds/rss/
 *   • Decrypt     https://decrypt.co/feed
 *   • CoinTelegraph https://cointelegraph.com/rss
 *
 * Market data:  CoinGecko public API
 * Global stats: CoinGecko /global
 * Fear & Greed: Alternative.me
 */

// ─── Keywords filter ──────────────────────────────────────────────────────────
const FILTER_KW   = ['ETF', 'SEC', 'hack', 'CPI', 'Fed', 'regulation', 'halving', 'FOMC', 'rate', 'inflation', 'approval', 'ban', 'crash'];
const HIGH_KW     = ['hack', 'SEC', 'CPI', 'FOMC', 'Fed', 'ban', 'crash', 'exploit', 'regulation', 'inflation'];
const MEDIUM_KW   = ['ETF', 'approval', 'halving', 'rate', 'inflow', 'outflow', 'bullish', 'bearish'];

export function classifyImpact(title = '') {
  const u = title.toUpperCase();
  if (HIGH_KW.some(k => u.includes(k.toUpperCase()))) return 'High';
  if (MEDIUM_KW.some(k => u.includes(k.toUpperCase()))) return 'Medium';
  return 'Low';
}

export function matchKeywords(title = '') {
  return FILTER_KW.filter(k => title.toLowerCase().includes(k.toLowerCase()));
}

// ─── Simple RSS XML parser (no dependencies) ──────────────────────────────────
function parseRSS(xml, sourceName) {
  const items = [];
  // Handle both CDATA and plain text titles
  const titleRe   = /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/gi;
  const linkRe    = /<(?:link|guid[^>]*isPermaLink[^>]*>|guid)>([^<]+)<\/(?:link|guid)>/gi;
  const dateRe    = /<pubDate>([\s\S]*?)<\/pubDate>/gi;

  // Split on <item> boundaries
  const chunks = xml.split(/<item[\s>]/i).slice(1);

  for (const chunk of chunks) {
    const rawTitle = chunk.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i)?.[1] ?? '';
    const title = rawTitle.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#039;/g,"'").trim();

    // Try to get the link (various RSS formats)
    let url = chunk.match(/<link>(https?:\/\/[^<]+)<\/link>/i)?.[1]
           ?? chunk.match(/<guid[^>]*isPermaLink[^>]*>(https?:\/\/[^<]+)<\/guid>/i)?.[1]
           ?? '';
    url = url.trim();

    const pubRaw = chunk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1]?.trim() ?? '';
    const publishedAt = pubRaw ? new Date(pubRaw).toISOString() : new Date().toISOString();

    if (!title || title.length < 10) continue;

    const kws = matchKeywords(title);
    if (kws.length === 0) continue; // skip non-relevant

    items.push({
      title,
      url,
      source: sourceName,
      publishedAt,
      impact: classifyImpact(title),
      keywords: kws,
    });
  }
  return items;
}

// ─── NEWS: Fetch from multiple RSS feeds ──────────────────────────────────────
const RSS_SOURCES = [
  { url: 'https://cointelegraph.com/rss',                             name: 'CoinTelegraph' },
  { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',           name: 'CoinDesk' },
  { url: 'https://decrypt.co/feed',                                    name: 'Decrypt' },
  { url: 'https://cryptoslate.com/feed/',                              name: 'CryptoSlate' },
  { url: 'https://bitcoinmagazine.com/.rss/full/',                     name: 'Bitcoin Magazine' },
];

export async function fetchNews() {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const allItems = [];

  // Fetch all RSS sources in parallel, ignore failures
  const results = await Promise.allSettled(
    RSS_SOURCES.map(async ({ url, name }) => {
      const res = await fetch(url, {
        next: { revalidate: 1800 }, // cache 30 min
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; CryptoDashboard/1.0)',
          'Accept': 'application/rss+xml, application/xml, text/xml, */*',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`${res.status}`);
      const text = await res.text();
      return parseRSS(text, name);
    })
  );

  for (const r of results) {
    if (r.status === 'fulfilled') allItems.push(...r.value);
  }

  // Filter to 24h, dedupe by title similarity, sort by date desc
  const recent = allItems
    .filter(a => new Date(a.publishedAt).getTime() >= cutoff)
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  // Simple deduplication: skip if title is >70% similar to an already-added item
  const deduped = [];
  for (const item of recent) {
    const isDupe = deduped.some(existing =>
      similarity(existing.title, item.title) > 0.7
    );
    if (!isDupe) deduped.push(item);
  }

  return deduped.slice(0, 20);
}

// Jaccard similarity on word sets
function similarity(a, b) {
  const wa = new Set(a.toLowerCase().split(/\W+/).filter(Boolean));
  const wb = new Set(b.toLowerCase().split(/\W+/).filter(Boolean));
  const intersection = [...wa].filter(w => wb.has(w)).length;
  const union = new Set([...wa, ...wb]).size;
  return union === 0 ? 0 : intersection / union;
}

// ─── GLOBAL MARKET STATS — CoinGecko /global ─────────────────────────────────
export async function fetchGlobalStats() {
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/global', {
      next: { revalidate: 3600 },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`${res.status}`);
    const { data } = await res.json();

    return {
      totalMarketCapUSD: data.total_market_cap?.usd ?? 0,
      totalVolumeUSD: data.total_volume?.usd ?? 0,
      btcDominance: data.market_cap_percentage?.btc ?? 0,
      ethDominance: data.market_cap_percentage?.eth ?? 0,
      activeCryptocurrencies: data.active_cryptocurrencies ?? 0,
      marketCapChangePercent24h: data.market_cap_change_percentage_24h_usd ?? 0,
    };
  } catch (err) {
    console.error('[fetchGlobalStats]', err.message);
    return { totalMarketCapUSD: 0, totalVolumeUSD: 0, btcDominance: 0, ethDominance: 0, activeCryptocurrencies: 0, marketCapChangePercent24h: 0 };
  }
}

// ─── MARKET DATA — CoinGecko /coins/markets ──────────────────────────────────
export async function fetchMarketData() {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets' +
      '?vs_currency=usd&order=market_cap_desc&per_page=200&page=1&sparkline=false&price_change_percentage=24h',
      { next: { revalidate: 3600 }, headers: { Accept: 'application/json' } }
    );
    if (!res.ok) throw new Error(`${res.status}`);
    const coins = await res.json();

    const mapped = coins.map(c => ({
      id: c.id,
      symbol: c.symbol.toUpperCase(),
      name: c.name,
      priceUSD: c.current_price,
      change24h: c.price_change_percentage_24h ?? 0,
      volume24h: c.total_volume,
      marketCap: c.market_cap,
      image: c.image,
      ath: c.ath,
      athChangePercent: c.ath_change_percentage,
    }));

    const sorted = [...mapped].sort((a, b) => b.change24h - a.change24h);
    const btc = mapped.find(c => c.symbol === 'BTC') ?? {};
    const eth = mapped.find(c => c.symbol === 'ETH') ?? {};

    return {
      gainers: sorted.slice(0, 10),
      losers: sorted.slice(-10).reverse(),
      btcPrice: btc.priceUSD ?? 0,
      btcChange24h: btc.change24h ?? 0,
      ethPrice: eth.priceUSD ?? 0,
      ethChange24h: eth.change24h ?? 0,
    };
  } catch (err) {
    console.error('[fetchMarketData]', err.message);
    return { gainers: [], losers: [], btcPrice: 0, btcChange24h: 0, ethPrice: 0, ethChange24h: 0 };
  }
}

// ─── TRENDING — CoinGecko /search/trending ───────────────────────────────────
export async function fetchTrending() {
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/search/trending', {
      next: { revalidate: 3600 },
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    return (data.coins ?? []).slice(0, 7).map(({ item: c }) => ({
      id: c.id,
      symbol: c.symbol.toUpperCase(),
      name: c.name,
      rank: c.market_cap_rank,
      image: c.thumb,
      priceUSD: c.data?.price ?? 0,
      change24h: c.data?.price_change_percentage_24h?.usd ?? 0,
    }));
  } catch (err) {
    console.error('[fetchTrending]', err.message);
    return [];
  }
}

// ─── FEAR & GREED — Alternative.me ───────────────────────────────────────────
export async function fetchFearGreed() {
  try {
    const res = await fetch('https://api.alternative.me/fng/?limit=7', {
      next: { revalidate: 3600 },
    });
    const data = await res.json();
    const history = (data.data ?? []).map(d => ({
      value: parseInt(d.value, 10),
      label: d.value_classification,
      date: d.timestamp,
    }));
    return { current: history[0] ?? { value: 50, label: 'Neutral' }, history };
  } catch (err) {
    console.error('[fetchFearGreed]', err.message);
    return { current: { value: 50, label: 'Neutral' }, history: [] };
  }
}

// ─── ETF ESTIMATE — derived from CoinGecko volume ────────────────────────────
export async function fetchEtfEstimate() {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum&sparkline=false&price_change_percentage=24h,7d',
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`${res.status}`);
    const coins = await res.json();

    const estimate = (coin) => {
      if (!coin) return 0;
      const change = coin.price_change_percentage_24h ?? 0;
      const vol = coin.total_volume ?? 0;
      const sign = change >= 0 ? 1 : -1;
      return sign * Math.abs(vol * 0.016 * (Math.abs(change) / 8));
    };

    const btc = coins.find(c => c.id === 'bitcoin');
    const eth = coins.find(c => c.id === 'ethereum');

    return [
      { asset: 'BTC', flowUSD: estimate(btc), change24h: btc?.price_change_percentage_24h ?? 0, volume24h: btc?.total_volume ?? 0, estimated: true },
      { asset: 'ETH', flowUSD: estimate(eth), change24h: eth?.price_change_percentage_24h ?? 0, volume24h: eth?.total_volume ?? 0, estimated: true },
    ];
  } catch (err) {
    console.error('[fetchEtfEstimate]', err.message);
    return [
      { asset: 'BTC', flowUSD: 0, change24h: 0, volume24h: 0, estimated: true },
      { asset: 'ETH', flowUSD: 0, change24h: 0, volume24h: 0, estimated: true },
    ];
  }
}

// ─── BIAS ENGINE ──────────────────────────────────────────────────────────────
export function computeBias({ btcFlow, ethFlow, btcChange24h, fearGreed, highImpactNews }) {
  const etfIn    = btcFlow > 0 || ethFlow > 0;
  const etfOut   = btcFlow < 0 && ethFlow < 0;
  const btcUp    = btcChange24h > 1;
  const btcDown  = btcChange24h < -1;
  const fgVal    = fearGreed?.value ?? 50;
  const greed    = fgVal >= 60;
  const fear     = fgVal <= 35;
  const noTrade  = highImpactNews.length > 0;
  const noTradeReason = noTrade ? highImpactNews[0].title.slice(0, 80) + '…' : '';

  // Score-based for NEUTRAL vs strong signal
  let score = 0;
  if (btcUp) score += 2; if (btcDown) score -= 2;
  if (etfIn) score += 1; if (etfOut) score -= 1;
  if (greed) score += 1; if (fear)   score -= 1;

  let bias, reason, confidence;
  if (score >= 3) {
    bias = 'BUY'; confidence = score >= 4 ? 'HIGH' : 'MEDIUM';
    reason = `BTC up ${btcChange24h.toFixed(1)}% · Est. ETF inflows · F&G ${fgVal} (${fearGreed?.label})`;
  } else if (score <= -3) {
    bias = 'SELL'; confidence = score <= -4 ? 'HIGH' : 'MEDIUM';
    reason = `BTC down ${Math.abs(btcChange24h).toFixed(1)}% · Est. ETF outflows · F&G ${fgVal} (${fearGreed?.label})`;
  } else {
    bias = 'WAIT'; confidence = 'LOW';
    reason = `Mixed signals · BTC ${btcChange24h >= 0 ? '+' : ''}${btcChange24h.toFixed(1)}% · F&G ${fgVal} (${fearGreed?.label})`;
  }

  // Individual signals breakdown for the UI
  const signals = [
    { label: 'BTC Price Action', value: btcChange24h >= 0 ? `+${btcChange24h.toFixed(2)}%` : `${btcChange24h.toFixed(2)}%`, bull: btcUp, bear: btcDown },
    { label: 'ETF Flow (est.)',  value: etfIn ? 'Inflow ↑' : etfOut ? 'Outflow ↓' : 'Neutral', bull: etfIn, bear: etfOut },
    { label: 'Fear & Greed',    value: `${fgVal} — ${fearGreed?.label}`, bull: greed, bear: fear },
    { label: 'High-Impact News', value: noTrade ? `${highImpactNews.length} event(s)` : 'Clear', bull: false, bear: noTrade },
  ];

  return { bias, confidence, reason, noTradeZone: noTrade, noTradeReason, signals, score };
}
