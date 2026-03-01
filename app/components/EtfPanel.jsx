'use client';

function fmtMoney(n) {
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${n < 0 ? '-' : '+'}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${n < 0 ? '-' : '+'}$${(abs / 1e6).toFixed(0)}M`;
  return `${n < 0 ? '-' : '+'}$${abs.toFixed(0)}`;
}

function FlowCard({ asset, data }) {
  if (!data) return null;
  const { flowUSD, change24h, volume24h } = data;
  const pos = flowUSD >= 0;
  const color = pos ? 'text-emerald-400' : 'text-red-400';
  const barColor = pos ? 'bg-emerald-500' : 'bg-red-500';
  const barGlow = pos ? 'shadow-glow-green' : 'shadow-glow-red';
  const icon = asset === 'BTC' ? '₿' : 'Ξ';
  const iconColor = asset === 'BTC' ? 'text-amber-400' : 'text-indigo-400';

  return (
    <div className="bg-ink-800/50 rounded-lg p-3.5 border border-wire/60 hover:border-wire transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`font-mono text-lg font-bold ${iconColor}`}>{icon}</span>
          <span className="text-xs font-mono text-slate-400">{asset} ETF</span>
        </div>
        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
          pos ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25'
              : 'bg-red-500/10 text-red-400 border border-red-500/25'
        }`}>
          {pos ? 'INFLOW ↑' : 'OUTFLOW ↓'}
        </span>
      </div>

      <div className={`font-mono text-2xl font-bold ${color} mb-2`}>{fmtMoney(flowUSD)}</div>

      {/* bar */}
      <div className="h-1.5 bg-ink-700 rounded-full overflow-hidden mb-2">
        <div className={`h-full ${barColor} rounded-full transition-all duration-1000`}
             style={{ width: `${Math.min(Math.abs(flowUSD) / 1e9 * 100, 100)}%` }} />
      </div>

      <div className="flex justify-between text-[10px] font-mono text-slate-600">
        <span>Vol: ${(volume24h / 1e9).toFixed(1)}B</span>
        <span className={change24h >= 0 ? 'text-emerald-500' : 'text-red-500'}>
          {change24h >= 0 ? '+' : ''}{change24h?.toFixed(2)}%
        </span>
      </div>
    </div>
  );
}

function TrendingRow({ coin, rank }) {
  const pos = coin.change24h >= 0;
  return (
    <div className="flex items-center gap-2 py-1.5 hover:bg-ink-800/30 rounded-lg px-1 transition-colors group">
      <span className="text-[10px] font-mono text-slate-700 w-4 text-right">{rank}</span>
      {coin.image && <img src={coin.image} alt={coin.symbol} width={16} height={16} className="rounded-full" />}
      <span className="text-[11px] font-mono font-semibold text-slate-300 flex-1">{coin.symbol}</span>
      <span className="text-[10px] font-mono text-slate-600 hidden sm:block truncate max-w-[60px]">{coin.name}</span>
      {coin.change24h !== 0 && (
        <span className={`text-[10px] font-mono font-semibold ${pos ? 'text-emerald-400' : 'text-red-400'}`}>
          {pos ? '+' : ''}{coin.change24h?.toFixed(1)}%
        </span>
      )}
      <span className="text-[9px] font-mono text-slate-700 ml-auto">🔥</span>
    </div>
  );
}

export default function EtfPanel({ flows = [], trending = [], loading }) {
  const btc = flows.find(f => f.asset === 'BTC');
  const eth = flows.find(f => f.asset === 'ETH');

  return (
    <div className="panel h-full">
      {/* Header */}
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <span className="text-base">💰</span>
          <span className="panel-title">ETF Flows · Trending</span>
        </div>
        <span className="text-[9px] font-mono text-slate-600 tracking-wider">ESTIMATED</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-slate-600 text-xs font-mono animate-pulse">LOADING...</div>
        ) : (
          <>
            {/* ETF flows */}
            <div className="space-y-3">
              <FlowCard asset="BTC" data={btc} />
              <FlowCard asset="ETH" data={eth} />
            </div>

            <div className="text-[9px] font-mono text-slate-700 leading-relaxed px-1">
              ⚠ Estimated from CoinGecko spot volume — no free ETF API exists publicly
            </div>

            {/* Trending */}
            {trending.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2 pt-2 border-t border-wire/40">
                  <span className="text-base">🔥</span>
                  <span className="text-[10px] font-mono text-slate-500 tracking-widest uppercase">Trending Now</span>
                  <span className="text-[9px] font-mono text-slate-700 ml-auto">CoinGecko</span>
                </div>
                <div className="space-y-0.5">
                  {trending.map((c, i) => <TrendingRow key={c.id} coin={c} rank={i + 1} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
