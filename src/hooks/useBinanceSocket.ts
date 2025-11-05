import { useState, useEffect, useRef } from 'react';

export interface AggTrade {
  e: string;
  E: number;
  s: string;
  a: number;
  p: string;
  q: string;
  f: number;
  l: number;
  T: number;
  m: boolean;
}

export interface DepthUpdate {
  e: string;
  E: number;
  s: string;
  U: number;
  u: number;
  b: [string, string][];
  a: [string, string][];
}

const WEBSOCKET_URL = 'wss://stream.binance.com:9443/stream?streams=';
const SYMBOL = 'btcusdt';

export const useBinanceSocket = () => {
  const [lastAggTrade, setLastAggTrade] = useState<AggTrade | null>(null);
  const [lastDepthUpdate, setLastDepthUpdate] = useState<DepthUpdate | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    const connect = () => {
      const streamNames = `${SYMBOL}@aggTrade/${SYMBOL}@depth`;
      const socket = new WebSocket(`${WEBSOCKET_URL}${streamNames}`);

      socket.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
      };

      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.stream.endsWith('@aggTrade')) {
          setLastAggTrade(message.data);
        } else if (message.stream.endsWith('@depth')) {
          setLastDepthUpdate(message.data);
        }
      };

      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      socket.onclose = () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
        setTimeout(connect, 5000);
      };

      ws.current = socket;
    };

    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return { lastAggTrade, lastDepthUpdate, isConnected };
};
