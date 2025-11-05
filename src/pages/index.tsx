import { useBinanceSocket } from '@/hooks/useBinanceSocket';
import { RecentTrades } from '@/components/recentTrades';
import { OrderBook } from '@/components/orderBook';
import Head from 'next/head';

export default function Home() {
  const { lastAggTrade, lastDepthUpdate, isConnected } = useBinanceSocket();

  return (
    <>
      <Head>
        <title>Binance Order Book</title>
      </Head>
      <main className="flex min-h-screen flex-col items-center justify-start p-4 md:p-8 bg-gray-900 text-white">
        <h1 className="text-3xl font-bold mb-2">
          BTC/USDT Order Book & Trades
        </h1>
        <div className="mb-6">
          <span className="text-sm">
            Connection Status: {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 w-full max-w-7xl gap-6">
          <div className="lg:col-span-2 bg-gray-800 p-4 rounded-lg shadow-xl">
            <OrderBook lastUpdate={lastDepthUpdate} />
          </div>
          <div className="bg-gray-800 p-4 rounded-lg shadow-xl">
            <RecentTrades lastTrade={lastAggTrade} />
          </div>
        </div>
      </main>
    </>
  );
}
