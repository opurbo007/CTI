'use client';

function fmt(n, dec = 2) {
  if (!n) return '—';
  if (n >= 1e12) return `$${(n / 1e12).toFixed(dec)}T`;
  if (n >= 1e9)  return `$${(n / 1e9).toFixed(dec)}B`;
  if (n >= 1e6)  return `$${(n / 1e6).toFixed(dec)}M`;
  return `$${n.toFixed(dec)}`;
}

function Stat({ label, value, sub, subColor = 'text-slate-500', border = true }) {
  return (
    <div className={`flex flex-col gap-0.5 px-4 py-3 ${border ? 'border-r border-wire last:border-r-0' : ''}`}>
      <div className="text-[9px] font-mono tracking-widest text-slate-500 uppercase">{label}</div>
      <div className="text-sm font-mono font-semibold text-slate-200">{value}</div>
      {sub && <div className={`text-[10px] font-mono ${subColor}`}>{sub}</div>}
    </div>
  );
}

export default function StatsBar({ global, market }) {
  const g = global ?? {};
  const changeColor = g.marketCapChangePercent24h >= 0 ? 'text-emerald-400' : 'text-red-400';
  const fgVal = g.fearGreed?.current?.value ?? 50;
  const fgLabel = g.fearGreed?.current?.label ?? 'Neutral';
  const fgColor = fgVal >= 60 ? 'text-emerald-400' : fgVal <= 35 ? 'text-red-400' : 'text-amber-400';

  return (
    <div className="bg-ink-900 border border-wire rounded-xl overflow-hidden animate-fade-in">
      <div className="flex overflow-x-auto divide-x divide-wire scrollbar-hide">
        <Stat label="Total Market Cap"
              value={fmt(g.totalMarketCapUSD)}
              sub={g.marketCapChangePercent24h ? `${g.marketCapChangePercent24h >= 0 ? '+' : ''}${g.marketCapChangePercent24h?.toFixed(2)}% 24h` : null}
              subColor={changeColor} />
        <Stat label="24h Volume"     value={fmt(g.totalVolumeUSD)} />
        <Stat label="BTC Price"
              value={market?.btcPrice ? `$${market.btcPrice.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : '—'}
              sub={market?.btcChange24h ? `${market.btcChange24h >= 0 ? '+' : ''}${market.btcChange24h?.toFixed(2)}%` : null}
              subColor={market?.btcChange24h >= 0 ? 'text-emerald-400' : 'text-red-400'} />
        <Stat label="ETH Price"
              value={market?.ethPrice ? `$${market.ethPrice.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : '—'}
              sub={market?.ethChange24h ? `${market.ethChange24h >= 0 ? '+' : ''}${market.ethChange24h?.toFixed(2)}%` : null}
              subColor={market?.ethChange24h >= 0 ? 'text-emerald-400' : 'text-red-400'} />
        <Stat label="BTC Dominance"  value={g.btcDominance ? `${g.btcDominance?.toFixed(1)}%` : '—'} />
        <Stat label="ETH Dominance"  value={g.ethDominance ? `${g.ethDominance?.toFixed(1)}%` : '—'} />
        <Stat label="Fear & Greed"   value={`${fgVal} / 100`} sub={fgLabel} subColor={fgColor} />
        <Stat label="Active Coins"   value={g.activeCryptocurrencies ? g.activeCryptocurrencies.toLocaleString() : '—'} border={false} />
      </div>
    </div>
  );
}
