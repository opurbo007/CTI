'use client';

const TOP_SYMBOLS = ['BTC','ETH','SOL','BNB','XRP','DOGE','ADA','AVAX','MATIC','DOT','LINK','UNI','ATOM','OP','ARB'];

export default function TickerBar({ market }) {
  const coins = market?.gainers && market?.losers
    ? [...(market.gainers ?? []), ...(market.losers ?? [])].filter(c => TOP_SYMBOLS.includes(c.symbol)).slice(0, 12)
    : [];

  if (coins.length === 0) return null;

  const items = [...coins, ...coins]; // duplicate for seamless loop

  return (
    <div className="bg-ink-800/80 border-b border-wire overflow-hidden">
      <div className="flex">
        {/* Label */}
        <div className="flex-shrink-0 px-4 flex items-center border-r border-wire bg-ink-800 z-10">
          <span className="text-[9px] font-mono text-amber-400 tracking-widest uppercase font-semibold">LIVE</span>
        </div>

        {/* Ticker */}
        <div className="overflow-hidden flex-1">
          <div className="flex gap-0 whitespace-nowrap" style={{ animation: 'ticker 40s linear infinite' }}>
            {items.map((coin, i) => {
              const pos = coin.change24h >= 0;
              return (
                <div key={i} className="inline-flex items-center gap-2 px-5 py-2 border-r border-wire/30 flex-shrink-0">
                  {coin.image && <img src={coin.image} alt={coin.symbol} width={14} height={14} className="rounded-full" />}
                  <span className="text-[11px] font-mono font-semibold text-slate-300">{coin.symbol}</span>
                  <span className="text-[11px] font-mono text-slate-400">
                    ${coin.priceUSD >= 1000
                      ? coin.priceUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })
                      : coin.priceUSD >= 1 ? coin.priceUSD.toFixed(2)
                      : coin.priceUSD.toFixed(4)}
                  </span>
                  <span className={`text-[10px] font-mono font-bold ${pos ? 'text-emerald-400' : 'text-red-400'}`}>
                    {pos ? '▲' : '▼'} {Math.abs(coin.change24h).toFixed(2)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
