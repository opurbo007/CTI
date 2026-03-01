'use client';

const CFG = {
  BUY:  { text: 'text-emerald-400', bg: 'bg-emerald-500/8', border: 'border-emerald-500/25', glyph: '▲', bar: 'bg-emerald-500' },
  SELL: { text: 'text-red-400',     bg: 'bg-red-500/8',     border: 'border-red-500/25',     glyph: '▼', bar: 'bg-red-500' },
  WAIT: { text: 'text-amber-400',   bg: 'bg-amber-500/8',   border: 'border-amber-500/25',   glyph: '◆', bar: 'bg-amber-500' },
};

function FGBar({ value, label }) {
  const col = value >= 60 ? 'bg-emerald-500' : value <= 35 ? 'bg-red-500' : 'bg-amber-500';
  const textCol = value >= 60 ? 'text-emerald-400' : value <= 35 ? 'text-red-400' : 'text-amber-400';
  // zones: 0-25 Extreme Fear, 25-45 Fear, 45-55 Neutral, 55-75 Greed, 75-100 Extreme Greed
  const zones = [
    { label: 'Ext. Fear', w: 25, col: 'bg-red-700' },
    { label: 'Fear',      w: 20, col: 'bg-red-500' },
    { label: 'Neutral',   w: 10, col: 'bg-slate-500' },
    { label: 'Greed',     w: 20, col: 'bg-emerald-500' },
    { label: 'Ext. Greed',w: 25, col: 'bg-emerald-700' },
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-mono text-slate-600 tracking-widest uppercase">Fear & Greed Index</span>
        <span className={`text-sm font-mono font-bold ${textCol}`}>{value} — {label}</span>
      </div>
      {/* Gradient bar with marker */}
      <div className="relative h-3 rounded-full overflow-hidden"
           style={{ background: 'linear-gradient(to right, #7f1d1d, #ef4444, #6b7280, #10b981, #064e3b)' }}>
        {/* Marker */}
        <div className="absolute top-0 bottom-0 w-0.5 bg-white rounded-full shadow-lg"
             style={{ left: `${value}%`, transition: 'left 0.5s ease' }} />
      </div>
      <div className="flex justify-between text-[8px] font-mono text-slate-700">
        <span>Extreme Fear</span><span>Fear</span><span>Neutral</span><span>Greed</span><span>Extreme Greed</span>
      </div>
    </div>
  );
}

function Signal({ sig }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-wire/30 last:border-0">
      <span className="text-[10px] font-mono text-slate-500">{sig.label}</span>
      <span className={`text-[11px] font-mono font-semibold ${
        sig.bull ? 'text-emerald-400' : sig.bear ? 'text-red-400' : 'text-slate-400'
      }`}>{sig.value}</span>
    </div>
  );
}

export default function BiasPanel({ bias, fearGreed, signals = [], loading }) {
  const cfg = CFG[bias] ?? CFG.WAIT;

  return (
    <div className="panel h-full">
      {/* Header */}
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <span className="text-base">🧠</span>
          <span className="panel-title">Bias Engine</span>
        </div>
        <span className="text-[9px] font-mono text-slate-600 tracking-wider">AUTO-COMPUTED</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {loading ? (
          <div className="flex items-center justify-center h-40 text-slate-600 text-xs font-mono animate-pulse">COMPUTING...</div>
        ) : (
          <>
            {/* Main verdict */}
            <div className={`rounded-xl border ${cfg.border} ${cfg.bg} p-4 text-center`}>
              <div className={`display text-5xl font-extrabold ${cfg.text} leading-none mb-1`}>{cfg.glyph}</div>
              <div className={`display text-3xl font-extrabold ${cfg.text} tracking-tight`}>{bias ?? 'WAIT'}</div>
              <div className="text-[10px] font-mono text-slate-600 mt-1 tracking-widest">MARKET VERDICT</div>
            </div>

            {/* Fear & Greed meter */}
            {fearGreed && (
              <div className="bg-ink-800/50 rounded-lg p-3 border border-wire/50">
                <FGBar value={fearGreed.value} label={fearGreed.label} />
              </div>
            )}

            {/* Signals breakdown */}
            {signals.length > 0 && (
              <div className="bg-ink-800/50 rounded-lg p-3 border border-wire/50">
                <div className="text-[9px] font-mono text-slate-600 tracking-widest uppercase mb-2">Signal Breakdown</div>
                {signals.map((s, i) => <Signal key={i} sig={s} />)}
              </div>
            )}

            {/* Logic rules */}
            <div className="bg-ink-800/50 rounded-lg p-3 border border-wire/50">
              <div className="text-[9px] font-mono text-slate-600 tracking-widest uppercase mb-2">Decision Logic</div>
              {[
                { key: 'BUY',  icon: '▲', label: 'ETF in + BTC up + Greed ≥ 60 + No risk news' },
                { key: 'SELL', icon: '▼', label: 'ETF out + BTC down OR Fear ≤ 35' },
                { key: 'WAIT', icon: '◆', label: 'Mixed or inconclusive signals' },
              ].map(rule => {
                const active = bias === rule.key;
                const c = CFG[rule.key];
                return (
                  <div key={rule.key} className={`flex items-center gap-2 py-1.5 px-2 rounded text-[10px] font-mono transition-colors ${
                    active ? `${c.bg} border ${c.border}` : 'text-slate-700'
                  }`}>
                    <span className={active ? c.text : 'text-slate-700'}>{rule.icon}</span>
                    <span className={active ? 'text-slate-300' : 'text-slate-700'}>{rule.label}</span>
                    {active && <span className={`ml-auto text-[9px] font-bold ${c.text}`}>ACTIVE</span>}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
