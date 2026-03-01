'use client';
import { useState } from 'react';

function fmtPrice(p) {
  if (!p) return '—';
  if (p >= 10000) return `$${p.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  if (p >= 1)     return `$${p.toFixed(2)}`;
  if (p >= 0.01)  return `$${p.toFixed(4)}`;
  return `$${p.toFixed(7)}`;
}

function fmtVol(v) {
  if (v >= 1e9) return `${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(0)}M`;
  return `${(v / 1e3).toFixed(0)}K`;
}

function ChangeBar({ pct, max }) {
  const w = Math.min(Math.abs(pct) / (max || 1) * 100, 100);
  const pos = pct >= 0;
  return (
    <div className="h-0.5 bg-ink-700 rounded-full overflow-hidden mt-0.5">
      <div className={`h-full rounded-full ${pos ? 'bg-emerald-500' : 'bg-red-500'} opacity-60`} style={{ width: `${w}%` }} />
    </div>
  );
}

function CoinRow({ coin, isGainer, rank, maxChange }) {
  const pos = coin.change24h >= 0;
  return (
    <tr className="group hover:bg-ink-800/40 transition-colors">
      <td className="pl-4 pr-2 py-2 text-[10px] font-mono text-slate-700 w-6">{rank}</td>
      <td className="py-2 pr-2">
        <div className="flex items-center gap-2">
          {coin.image && <img src={coin.image} alt={coin.symbol} width={18} height={18} className="rounded-full flex-shrink-0" />}
          <div>
            <div className="text-[11px] font-mono font-semibold text-slate-200">{coin.symbol}</div>
            <div className="text-[9px] font-mono text-slate-600 truncate max-w-[70px]">{coin.name}</div>
          </div>
        </div>
      </td>
      <td className="py-2 pr-2 text-[10px] font-mono text-slate-400">{fmtPrice(coin.priceUSD)}</td>
      <td className="py-2 pr-4">
        <div className={`text-[12px] font-mono font-bold text-right ${pos ? 'text-emerald-400' : 'text-red-400'}`}>
          {pos ? '+' : ''}{coin.change24h?.toFixed(2)}%
        </div>
        <ChangeBar pct={coin.change24h} max={maxChange} />
      </td>
      <td className="py-2 pr-4 text-right text-[10px] font-mono text-slate-600">{fmtVol(coin.volume24h)}</td>
    </tr>
  );
}

export default function MoversPanel({ gainers = [], losers = [], loading }) {
  const [tab, setTab] = useState('gainers');
  const coins = tab === 'gainers' ? gainers : losers;
  const maxChange = Math.max(...coins.map(c => Math.abs(c.change24h ?? 0)), 1);

  return (
    <div className="panel h-full">
      {/* Header */}
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <span className="text-base">📊</span>
          <span className="panel-title">Top Movers</span>
        </div>
        <span className="text-[9px] font-mono text-slate-600 tracking-wider">24H · COINGECKO</span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-wire">
        {[['gainers','▲ Gainers','text-emerald-400','border-emerald-400'],
          ['losers','▼ Dumpers','text-red-400','border-red-400']
        ].map(([key, label, textCol, borderCol]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex-1 py-2.5 text-[11px] font-mono tracking-wider transition-all relative border-b-2 ${
              tab === key
                ? `${textCol} ${borderCol} bg-ink-800/40`
                : 'text-slate-600 border-transparent hover:text-slate-400'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 space-y-3 animate-pulse">
            {[...Array(8)].map((_, i) => <div key={i} className="h-8 bg-wire/30 rounded" />)}
          </div>
        ) : (
          <table className="w-full">
            <thead className="sticky top-0 bg-ink-800 z-10">
              <tr>
                <th className="pl-4 pr-2 py-2 text-[9px] font-mono tracking-widest text-slate-600 text-left w-6">#</th>
                <th className="py-2 pr-2 text-[9px] font-mono tracking-widest text-slate-600 text-left">COIN</th>
                <th className="py-2 pr-2 text-[9px] font-mono tracking-widest text-slate-600 text-left">PRICE</th>
                <th className="py-2 pr-4 text-[9px] font-mono tracking-widest text-slate-600 text-right">24H %</th>
                <th className="py-2 pr-4 text-[9px] font-mono tracking-widest text-slate-600 text-right">VOLUME</th>
              </tr>
            </thead>
            <tbody>
              {coins.map((c, i) => (
                <CoinRow key={c.symbol} coin={c} isGainer={tab === 'gainers'} rank={i + 1} maxChange={maxChange} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
