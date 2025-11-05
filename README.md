# Real-Time Stock Order Book Visualizer

This is a high-performance, real-time stock order book visualizer built with Next.js and TypeScript, connecting to the live Binance WebSocket API.

This project was built to fulfill an assignment requiring the management of complex, high-frequency state while maintaining a responsive, non-blocking UI.

**[]**

![Screenshot of the application](public/demo-screenshot.png) 

---

## 🚀 How to Run

1.  **Clone the repository:**
    ```bash
    git clone [your-repo-url]
    cd binance-orderbook
    ```

2.  **Install dependencies:**
    (This project uses `npm`)
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open the application:**
    Open [http://localhost:3000](http://localhost:3000) in your browser to see the live data stream.

---

## 🛠️ Stack

* **Framework:** Next.js (using Pages Router)
* **Language:** TypeScript
* **State Management:** React Hooks (`useReducer`, `useMemo`, `useState`)
* **Styling:** Tailwind CSS

---

## 📖 Technical Choices & Design

This project's primary challenge is performance. The UI must remain fluid while processing a constant stream of high-frequency data from two WebSocket feeds. Here is an explanation of the design choices made to meet this challenge.

### 1. Part 1: Data Feed (`useBinanceSocket` hook)

* **Combined Streams:** I am using a single WebSocket connection to subscribe to both the `aggTrade` (Recent Trades) and `depth` (Order Book Deltas) streams. This is far more efficient than opening two separate connections.
* **Robustness:** The hook is built to be resilient. If the connection is lost (which it will be), the `onclose` handler automatically attempts to reconnect after a 5-second delay, ensuring the application can run unattended.

### 2. Part 2: The Order Book Component (Performance)

This is the most critical part of the application. A naive approach (like storing bids in a `useState` array) would cause catastrophic performance issues, as sorting a large array on every update would block the main thread.

My solution is a high-performance, three-part system:

1.  **State (`useReducer` + `Map`):**
    * The state of the bids and asks is managed by a `useReducer` hook for predictable, immutable updates.
    * The state itself is *not* an array. It is a `Map` (`Map<string, string>`). This is the key design choice. Using a `Map` provides **O(1) (constant time)** complexity for all operations:
        * **Adding** a new price level.
        * **Updating** an existing price level's amount.
        * **Deleting** a price level (when its amount is '0').
    * This ensures that processing incoming data deltas is *always* fast, regardless of whether the order book has 10 levels or 10,000.

2.  **Derivation (`useMemo`):**
    * The high-frequency *writes* (updating the `Map`) are separated from the low-frequency *reads* (rendering the list).
    * The `Map` state is converted into a sorted array for rendering *only* when the data changes, using a `useMemo` hook.
    * This "memoized" array is what the component renders, ensuring the expensive sorting and cumulative total calculations *only* run when necessary, not on every single render.

3.  **Rendering (`React.memo`):**
    * The individual `OrderBookRowComponent` is wrapped in `React.memo`.
    * This prevents React from re-rendering a row (e.g., the bid at $60,100) if only a *different* row (the bid at $60,101) receives an update. This significantly reduces the number of DOM updates and further boosts UI performance.

### 3. Part 3: The Recent Trades Component

* **Direction:** The trade "direction" (market buy vs. market sell) is correctly inferred from the `m` (is buyer market maker?) boolean flag in the `aggTrade` payload.
* **Highlighting:** This `isMarketBuy` boolean is then used to apply the correct (red/green) text color and the `animate-flash-*` class to the new trade, fulfilling the UI requirement."# 2Cents_Assignment" 
