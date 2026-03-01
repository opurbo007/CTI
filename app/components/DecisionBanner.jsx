'use client';

const CFG = {
  BUY: {
    bg: 'bg-emerald-500/5',
    border: 'border-emerald-500/30',
    glow: 'shadow-glow-green',
    text: 'text-emerald-400',
    icon: '▲',
    label: 'TRADE NOW',
    sub: 'Conditions aligned — Consider entry',
    barColor: 'bg-emerald-500',
    pulse: 'bg-emerald-400',
  },
  SELL: {
    bg: 'bg-red-500/5',
    border: 'border-red-500/30',
    glow: 'shadow-glow-red',
    text: 'text-red-400',
    icon: '▼',
    label: 'CAUTION',
    sub: 'Bearish signals present — Consider exit',
    barColor: 'bg-red-500',
    pulse: 'bg-red-400',
  },
  WAIT: {
    bg: 'bg-amber-500/5',
    border: 'border-amber-500/25',
    glow: 'shadow-glow-amber',
    text: 'text-amber-400',
    icon: '◆',
    label: 'WAIT',
    sub: 'Mixed signals — No clear edge detected',
    barColor: 'bg-amber-500',
    pulse: 'bg-amber-400',
  },
};

const CONF_COLOR = { HIGH: 'text-slate-200', MEDIUM: 'text-slate-400', LOW: 'text-slate-500' };

export default function DecisionBanner({ bias, noTradeZone, noTradeReason, confidence, reason, signals = [] }) {
  const cfg = CFG[bias] ?? CFG.WAIT;
  const displayBias = noTradeZone ? 'WAIT' : bias;
  const displayCfg = noTradeZone ? CFG.WAIT : cfg;

  return (
    <div className={`rounded-xl border ${displayCfg.border} ${displayCfg.bg} ${displayCfg.glow} p-4 animate-fade-in`}>
      {/* NO TRADE ZONE overlay */}
      {noTradeZone && (
        <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
          <span className="text-xl animate-pulse">⛔</span>
          <div className="flex-1">
            <p className="text-red-400 font-bold text-sm tracking-wider font-mono">NO TRADE ZONE — HIGH IMPACT EVENT</p>
            {noTradeReason && <p className="text-red-400/70 text-xs mt-0.5 truncate">{noTradeReason}</p>}
          </div>
          <div className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
        </div>
      )}

      <div className="flex items-center gap-6 flex-wrap">
        {/* Big verdict */}
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-xl ${displayCfg.bg} border ${displayCfg.border} flex items-center justify-center`}>
            <span className={`display text-3xl font-bold ${displayCfg.text}`}>{displayCfg.icon}</span>
          </div>
          <div>
            <div className={`display text-4xl font-extrabold ${displayCfg.text} leading-none tracking-tight`}>
              {displayCfg.label}
            </div>
            <div className="text-slate-500 text-xs mt-1 font-mono tracking-wider">{displayCfg.sub}</div>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden lg:block w-px h-14 bg-wire" />

        {/* Signals grid */}
        <div className="flex-1 grid grid-cols-2 xl:grid-cols-4 gap-3">
          {signals.map((sig, i) => (
            <div key={i} className="bg-ink-800/60 rounded-lg p-2.5 border border-wire/50">
              <div className="text-[10px] text-slate-500 font-mono tracking-wider mb-1">{sig.label.toUpperCase()}</div>
              <div className={`text-sm font-mono font-semibold ${sig.bull ? 'text-emerald-400' : sig.bear ? 'text-red-400' : 'text-slate-400'}`}>
                {sig.value}
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="hidden lg:block w-px h-14 bg-wire" />

        {/* Confidence */}
        <div className="flex flex-col items-center gap-1">
          <div className="text-[10px] text-slate-500 font-mono tracking-widest">CONFIDENCE</div>
          <div className={`display text-2xl font-bold ${CONF_COLOR[confidence ?? 'LOW']}`}>{confidence ?? 'LOW'}</div>
          <div className="flex gap-1 mt-1">
            {['HIGH','MEDIUM','LOW'].map(lvl => (
              <div key={lvl} className={`h-1.5 w-6 rounded-full ${
                (confidence === 'HIGH' && lvl !== 'HIGH') ? 'bg-wire' :
                (confidence === 'MEDIUM' && lvl === 'LOW') ? 'bg-wire' :
                lvl === 'HIGH' ? 'bg-emerald-500' :
                lvl === 'MEDIUM' ? 'bg-amber-500' : 'bg-red-500'
              }`} />
            ))}
          </div>
        </div>
      </div>

      {/* Reason */}
      {reason && (
        <div className="mt-3 pt-3 border-t border-wire/40 text-xs text-slate-500 font-mono">
          <span className="text-slate-600 mr-2">SIGNAL →</span>{reason}
        </div>
      )}
    </div>
  );
}
