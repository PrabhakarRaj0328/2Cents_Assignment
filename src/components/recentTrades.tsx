import React, { useState, useEffect, useRef } from 'react';
import { AggTrade } from '../hooks/useBinanceSocket';

interface RecentTradesProps {
  lastTrade: AggTrade | null;
}

export const RecentTrades = ({ lastTrade }: RecentTradesProps) => {
  const [trades, setTrades] = useState<AggTrade[]>([]);
  const lastTradeIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (lastTrade && lastTrade.a !== lastTradeIdRef.current) {
      setTrades(prevTrades => [lastTrade, ...prevTrades].slice(0, 50));
      lastTradeIdRef.current = lastTrade.a;
    }
  }, [lastTrade]);

  return (
    <div className="w-full">
      <h2 className="text-xl font-semibold mb-2">Recent Trades</h2>
      <div className="grid grid-cols-3 gap-4 font-mono text-xs text-gray-300 mb-2 uppercase tracking-wider">
        <span>Price (USDT)</span>
        <span className="text-right">Amount (BTC)</span>
        <span className="text-right">Time</span>
      </div>
      <div className="overflow-hidden">
        {trades.map((trade, index) => {
          const isMarketBuy = !trade.m;
          const colorClass = isMarketBuy ? 'text-green-500' : 'text-red-500';
          const flashClass = index === 0 
            ? (isMarketBuy ? 'flash-green' : 'flash-red') 
            : '';
          return (
            <div
              key={trade.a}
              className={`grid grid-cols-3 gap-4 font-mono text-sm ${flashClass}`}
            >
              <span className={colorClass}>{parseFloat(trade.p).toFixed(2)}</span>
              <span className="text-right">{parseFloat(trade.q).toFixed(5)}</span>
              <span className="text-right text-gray-500">
                {new Date(trade.T).toLocaleTimeString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
