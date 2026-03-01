'use client';

import { formatDistanceToNow } from 'date-fns';

const IMPACT_STYLE = {
  High:   { bar: 'bg-red-500',    badge: 'badge-high',   dot: 'bg-red-400' },
  Medium: { bar: 'bg-amber-500',  badge: 'badge-medium', dot: 'bg-amber-400' },
  Low:    { bar: 'bg-slate-600',  badge: 'badge-low',    dot: 'bg-slate-600' },
};

function timeAgo(str) {
  try { return formatDistanceToNow(new Date(str), { addSuffix: true }); }
  catch { return ''; }
}

export default function NewsPanel({ articles = [], loading }) {
  return (
    <div className="panel h-full">
      {/* Header */}
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <span className="text-base">📰</span>
          <span className="panel-title">Market News</span>
          {!loading && articles.length > 0 && (
            <span className="text-[10px] font-mono text-slate-600 ml-1">({articles.length})</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="live-dot" />
          <span className="text-[9px] font-mono text-slate-600 tracking-wider">RSS · FREE</span>
        </div>
      </div>

      {/* Keyword filters */}
      <div className="flex flex-wrap gap-1 px-4 py-2 border-b border-wire bg-ink-800/30">
        {['ETF','SEC','hack','CPI','Fed','regulation','FOMC','rate'].map(k => (
          <span key={k} className="text-[9px] font-mono px-2 py-0.5 rounded bg-ink-700 border border-wire text-slate-500 tracking-wide">
            {k}
          </span>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto divide-y divide-wire/40">
        {loading && (
          <div className="flex flex-col gap-3 p-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="space-y-2 animate-pulse">
                <div className="h-3 bg-wire rounded w-full" />
                <div className="h-3 bg-wire/50 rounded w-3/4" />
                <div className="h-2 bg-wire/30 rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {!loading && articles.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 h-48 text-slate-600">
            <span className="text-3xl">📡</span>
            <span className="text-xs font-mono tracking-widest">NO RELEVANT NEWS IN 24H</span>
            <span className="text-[10px] text-slate-700 font-mono">RSS feeds: CoinDesk · CoinTelegraph · Decrypt</span>
          </div>
        )}

        {!loading && articles.map((a, i) => {
          const style = IMPACT_STYLE[a.impact] ?? IMPACT_STYLE.Low;
          return (
            <article key={i} className="relative group hover:bg-ink-800/30 transition-colors">
              {/* Impact bar */}
              <div className={`absolute left-0 top-0 bottom-0 w-0.5 ${style.bar} opacity-60`} />

              <div className="pl-4 pr-4 py-3">
                <a href={a.url || '#'} target="_blank" rel="noopener noreferrer"
                   className="block text-[12px] leading-snug text-slate-300 group-hover:text-white transition-colors font-medium mb-2">
                  {a.title}
                </a>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono text-slate-500">{a.source}</span>
                  <span className="text-wire">·</span>
                  <span className="text-[10px] font-mono text-slate-600">{timeAgo(a.publishedAt)}</span>

                  {a.keywords?.slice(0, 3).map((kw, j) => (
                    <span key={j} className="text-[9px] font-mono px-1.5 py-px rounded bg-amber-500/8 border border-amber-500/20 text-amber-500/80">
                      #{kw}
                    </span>
                  ))}

                  <span className={`${style.badge} ml-auto`}>{a.impact}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="px-4 py-2 border-t border-wire bg-ink-800/20">
        <p className="text-[9px] font-mono text-slate-700">
          Sources: CoinTelegraph · CoinDesk · Decrypt · CryptoSlate · Bitcoin Magazine
        </p>
      </div>
    </div>
  );
}
