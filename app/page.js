'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import DecisionBanner from './components/DecisionBanner';
import StatsBar from './components/StatsBar';
import NewsPanel from './components/NewsPanel';
import EtfPanel from './components/EtfPanel';
import MoversPanel from './components/MoversPanel';
import BiasPanel from './components/BiasPanel';
import TickerBar from './components/TickerBar';

const REFRESH_MS = 10 * 60 * 1000; // 10 min

export default function Dashboard() {
  const [news,   setNews]   = useState([]);
  const [market, setMarket] = useState({});
  const [global, setGlobal] = useState({});
  const [etf,    setEtf]    = useState([]);
  const [bias,   setBias]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [nextUpdate, setNextUpdate] = useState(null);
  const [error,  setError]  = useState(null);
  const timerRef = useRef(null);

  const refresh = useCallback(async (isManual = false) => {
    if (isManual) setLoading(true);
    setError(null);
    try {
      const [nr, mr, gr, er, br] = await Promise.all([
        fetch('/api/news').then(r => r.json()),
        fetch('/api/market').then(r => r.json()),
        fetch('/api/global').then(r => r.json()),
        fetch('/api/etf').then(r => r.json()),
        fetch('/api/bias').then(r => r.json()),
      ]);
      if (nr.success) setNews(nr.data);
      if (mr.success) setMarket(mr.data);
      if (gr.success) setGlobal(gr.data);
      if (er.success) setEtf(er.data);
      if (br.success) setBias(br.data);
      const now = new Date();
      setLastUpdate(now);
      setNextUpdate(new Date(now.getTime() + REFRESH_MS));
    } catch (err) {
      setError('Connection error — check network');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    timerRef.current = setInterval(() => refresh(), REFRESH_MS);
    return () => clearInterval(timerRef.current);
  }, [refresh]);

  // Countdown timer
  const [countdown, setCountdown] = useState('');
  useEffect(() => {
    const tick = setInterval(() => {
      if (!nextUpdate) return;
      const diff = Math.max(0, nextUpdate - Date.now());
      const mins = Math.floor(diff / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown(`${mins}:${secs.toString().padStart(2,'0')}`);
    }, 1000);
    return () => clearInterval(tick);
  }, [nextUpdate]);

  const { bias: biasVerdict, confidence, reason, noTradeZone, noTradeReason, signals = [] } = bias ?? {};

  return (
    <div className="min-h-screen bg-ink-950 flex flex-col">

      {/* ── TOP CHROME ─────────────────────────────────────────────────────── */}
      <header className="bg-ink-900 border-b border-wire flex-shrink-0">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 flex-wrap">

          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <span className="display text-amber-400 font-black text-sm">◈</span>
            </div>
            <div>
              <h1 className="display text-white font-bold text-base leading-none tracking-tight">
                Crypto Trade Intelligence
              </h1>
              <p className="text-[9px] font-mono text-slate-600 tracking-widest mt-0.5">
                FREE · NO API KEYS · COINGECKO · RSS FEEDS
              </p>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-4">
            {/* Live indicator */}
            <div className="flex items-center gap-2">
              <span className="live-dot" />
              <span className="text-[10px] font-mono text-slate-600">LIVE</span>
            </div>

            {/* Timestamps */}
            {lastUpdate && (
              <div className="text-right hidden sm:block">
                <div className="text-[9px] font-mono text-slate-700">UPDATED {lastUpdate.toLocaleTimeString()}</div>
                <div className="text-[9px] font-mono text-slate-700">NEXT IN {countdown}</div>
              </div>
            )}

            {/* Refresh btn */}
            <button onClick={() => refresh(true)}
              className="px-3 py-1.5 text-[10px] font-mono tracking-wider text-amber-400 border border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 rounded-lg transition-colors flex items-center gap-1.5">
              <span className={loading ? 'animate-spin' : ''}>↺</span>
              <span>{loading ? 'Loading' : 'Refresh'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Ticker bar */}
      {!loading && <TickerBar market={market} />}

      {/* ── MAIN ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1800px] w-full mx-auto px-4 sm:px-6 py-5 flex flex-col gap-4">

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/8 border border-red-500/25 text-red-400 text-xs font-mono">
            ⚠ {error}
          </div>
        )}

        {/* 1. DECISION BANNER — most important thing */}
        <DecisionBanner
          bias={biasVerdict}
          confidence={confidence}
          reason={reason}
          noTradeZone={noTradeZone}
          noTradeReason={noTradeReason}
          signals={signals}
        />

        {/* 2. GLOBAL STATS BAR */}
        <StatsBar global={global} market={market} />

        {/* 3. FOUR PANELS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 flex-1" style={{ minHeight: '560px' }}>
          <NewsPanel   articles={news}  loading={loading} />
          <EtfPanel    flows={etf}      trending={global?.trending ?? []}  loading={loading} />
          <MoversPanel gainers={market.gainers ?? []} losers={market.losers ?? []}  loading={loading} />
          <BiasPanel   bias={biasVerdict} fearGreed={bias?.fearGreed} signals={signals} loading={loading} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between py-3 border-t border-wire/30">
          <p className="text-[9px] font-mono text-slate-700">
            CoinGecko · CoinTelegraph RSS · CoinDesk RSS · Decrypt RSS · Alternative.me · All free · No keys
          </p>
          <p className="text-[9px] font-mono text-slate-700">NOT FINANCIAL ADVICE</p>
        </div>
      </main>
    </div>
  );
}
