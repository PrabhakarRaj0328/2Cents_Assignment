import React, { useReducer, useEffect, useMemo } from 'react';
import { DepthUpdate } from '../hooks/useBinanceSocket';

interface OrderBookState {
  bids: Map<string, string>;
  asks: Map<string, string>;
}

type OrderBookAction = {
  type: 'UPDATE';
  payload: DepthUpdate;
};

const updateOrderBook = (
  currentMap: Map<string, string>,
  updates: [string, string][]
): Map<string, string> => {
  const newMap = new Map(currentMap);
  for (const [price, amount] of updates) {
    if (parseFloat(amount) === 0) {
      newMap.delete(price);
    } else {
      newMap.set(price, amount);
    }
  }
  return newMap;
};

const orderBookReducer = (
  state: OrderBookState,
  action: OrderBookAction
): OrderBookState => {
  switch (action.type) {
    case 'UPDATE':
      return {
        bids: updateOrderBook(state.bids, action.payload.b),
        asks: updateOrderBook(state.asks, action.payload.a),
      };
    default:
      return state;
  }
};

const initialState: OrderBookState = {
  bids: new Map(),
  asks: new Map(),
};

export interface OrderBookRowData {
  price: string;
  amount: string;
  total: string;
  depthPercent: number;
}

interface OrderBookProps {
  lastUpdate: DepthUpdate | null;
}

export const OrderBook = ({ lastUpdate }: OrderBookProps) => {
  const [state, dispatch] = useReducer(orderBookReducer, initialState);

  useEffect(() => {
    if (lastUpdate) {
      dispatch({ type: 'UPDATE', payload: lastUpdate });
    }
  }, [lastUpdate]);

  const sortedBids = useMemo(() => {
    return Array.from(state.bids.entries())
      .map(([price, amount]) => ({ price, amount }))
      .sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
  }, [state.bids]);

  const sortedAsks = useMemo(() => {
    return Array.from(state.asks.entries())
      .map(([price, amount]) => ({ price, amount }))
      .sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
  }, [state.asks]);

  const processList = (
    list: { price: string; amount: string }[],
    limit: number = 20
  ): OrderBookRowData[] => {
    let cumulativeTotal = 0;
    const limitedList = list.slice(0, limit);

    const processed = limitedList.map(item => {
      cumulativeTotal += parseFloat(item.amount);
      return {
        price: item.price,
        amount: item.amount,
        total: cumulativeTotal.toFixed(4),
      };
    });

    const maxTotal = cumulativeTotal;

    return processed.map(item => ({
      ...item,
      depthPercent: maxTotal > 0 ? (parseFloat(item.total) / maxTotal) * 100 : 0,
    }));
  };

  const bidsList = useMemo(() => processList(sortedBids), [sortedBids]);
  const asksList = useMemo(() => processList(sortedAsks), [sortedAsks]);

  const spread = useMemo(() => {
    if (asksList.length > 0 && bidsList.length > 0) {
      const lowestAsk = parseFloat(asksList[0].price);
      const highestBid = parseFloat(bidsList[0].price);
      return (lowestAsk - highestBid).toFixed(2);
    }
    return '0.00';
  }, [bidsList, asksList]);

  return (
    <div className="flex flex-col w-full">
      <div className="text-center mb-4">
        <h3 className="text-xl font-bold">Spread: {spread}</h3>
      </div>
      <div className="grid grid-cols-2 gap-8">
        <OrderBookList title="Bids (Buy)" data={bidsList} type="bids" />
        <OrderBookList title="Asks (Sell)" data={asksList} type="asks" />
      </div>
    </div>
  );
};

const OrderBookList = ({ title, data, type }: {
  title: string;
  data: OrderBookRowData[];
  type: 'bids' | 'asks';
}) => (
  <div>
    <h2 className={`text-xl font-semibold mb-2 ${
      type === 'bids' ? 'text-green-500' : 'text-red-500'
    }`}>
      {title}
    </h2>
    <div className="grid grid-cols-3 gap-4 font-mono text-xs text-gray-300 mb-2 uppercase tracking-wider">
      <span>Price (USDT)</span>
      <span className="text-right">Amount (BTC)</span>
      <span className="text-right">Total</span>
    </div>
    {data.map((item) => (
      <OrderBookRowComponent key={item.price} {...item} type={type} />
    ))}
  </div>
);

const OrderBookRowComponent = React.memo(
  ({ price, amount, total, depthPercent, type }: OrderBookRowData & { type: 'bids' | 'asks' }) => {
    const isBid = type === 'bids';
    const barColor = isBid ? 'bg-green-500/20' : 'bg-red-500/20';
    const barWidthStyle = { width: `${depthPercent}%` };

    return (
      <div className="relative grid grid-cols-3 gap-4 font-mono text-sm py-0.5">
        <div 
          className={`absolute top-0 bottom-0 ${barColor} ${
            isBid ? 'right-0' : 'left-0'
          }`} 
          style={barWidthStyle} 
        />
        <span className={`relative z-10 ${isBid ? 'text-green-400' : 'text-red-400'}`}>
          {parseFloat(price).toFixed(2)}
        </span>
        <span className="relative z-10 text-right">{parseFloat(amount).toFixed(5)}</span>
        <span className="relative z-10 text-right">{total}</span>
      </div>
    );
  }
);

OrderBookRowComponent.displayName = 'OrderBookRowComponent';
