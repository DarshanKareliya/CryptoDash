import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import {
  Search,
  Star,
  TrendingUp,
  DollarSign,
  Bell,
  EuroIcon,
} from "lucide-react";
import { AppContext } from "./context/AppContext";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import "./index.css";

const API_BASE = "https://api.coingecko.com/api/v3";

export default function App() {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [amount, setAmount] = useState(1);
  const { watchlist, toggleWatchlist, darkMode, setDarkMode } =
    useContext(AppContext);

  // 1. Fetch Live Market Data
  useEffect(() => {
    const fetchCoins = async () => {
      try {
        const res = await axios.get(`${API_BASE}/coins/markets`, {
          params: {
            vs_currency: "eur",
            order: "market_cap_desc",
            per_page: 50,
            sparkline: true,
          },
        });
        setCoins(res.data);
      } catch (err) {
        console.error("Error fetching data", err);
      }
    };
    fetchCoins();
    const interval = setInterval(fetchCoins, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  // 7. Live Search and Filter
  const filteredCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-colors duration-300">
      <div className="max-w-7xl mx-auto p-6">
        {/* HEADER & TOGGLE (Feature 5) */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2 text-2xl font-bold text-blue-600 dark:text-blue-400">
            <TrendingUp size={32} /> <span>CryptoDashboard</span>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 bg-gray-200 dark:bg-gray-800 rounded-full shadow-md"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* LEFT SIDE: MARKET TABLE (Features 1, 2, 3, 7) */}
          <div className="lg:col-span-3">
            <div className="relative mb-6">
              <Search
                className="absolute left-3 top-3 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search by name or symbol..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-blue-500 outline-none"
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 uppercase text-xs font-semibold">
                  <tr>
                    <th className="p-4">Coin</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">24h Change</th>
                    <th className="p-4">7d Trend</th>
                    <th className="p-4 text-center">Watch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {filteredCoins.map((coin) => (
                    <tr
                      key={coin.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                    >
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={coin.image}
                          className="w-8 h-8 rounded-full"
                          alt=""
                        />
                        <div>
                          <div className="font-bold">{coin.name}</div>
                          <div className="text-xs text-gray-400 uppercase">
                            {coin.symbol}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-semibold">
                        ${coin.current_price.toLocaleString()}
                      </td>
                      <td
                        className={`p-4 font-medium €{
                          coin.price_change_percentage_24h > 0
                            ? "text-green-500"
                            : "text-red-500"
                        }`}
                      >
                        {coin.price_change_percentage_24h?.toFixed(2)}%
                      </td>
                      <td className="p-4 w-32 h-16">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={coin.sparkline_in_7d.price.map((p) => ({
                              p,
                            }))}
                          >
                            <Line
                              type="monotone"
                              dataKey="p"
                              stroke={
                                coin.price_change_percentage_24h > 0
                                  ? "#10b981"
                                  : "#ef4444"
                              }
                              strokeWidth={2}
                              dot={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </td>
                      <td className="p-4 text-center">
                        <button onClick={() => toggleWatchlist(coin.id)}>
                          <Star
                            size={20}
                            className={
                              watchlist.includes(coin.id)
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-300"
                            }
                          />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT SIDE: TOOLS (Features 4 & 6) */}
          <div className="space-y-6">
            {/* Feature 4: Converter */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <EuroIcon size={20} /> Converter
              </h2>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-3 mb-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-none outline-none"
                placeholder="Amount in BTC"
              />
              <div className="text-sm text-gray-500">Result:</div>
              <div className="text-2xl font-bold text-blue-500">
                €{(amount * (coins[0]?.current_price || 0)).toLocaleString()}{" "}
                EUR
              </div>
            </div>

            {/* Feature 6: Price Alert */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Bell size={20} /> Price Alert
              </h2>
              <input
                type="text"
                placeholder="Coin Symbol (e.g. BTC)"
                className="w-full p-3 mb-3 rounded-lg bg-gray-50 dark:bg-gray-700 border-none outline-none"
              />
              <input
                type="number"
                placeholder="Target Price"
                className="w-full p-3 mb-4 rounded-lg bg-gray-50 dark:bg-gray-700 border-none outline-none"
              />
              <button className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all">
                Set Alert
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
