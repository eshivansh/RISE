/**
 * File: src/data/homeContent.js
 * Static text and lists for the Home page.
 * Used by: components/home/Features.jsx, components/home/MarketCharts.jsx, components/home/Reviews.jsx, components/home/Ticker.jsx
 */
export const tickers = [
  { sym: "RELIANCE", price: "2,945.60", chg: "+1.24%", up: true },
  { sym: "TCS", price: "4,102.35", chg: "+0.87%", up: true },
  { sym: "HDFCBANK", price: "1,678.90", chg: "-0.45%", up: false },
  { sym: "INFY", price: "1,842.15", chg: "+2.10%", up: true },
  { sym: "ICICIBANK", price: "1,254.70", chg: "+0.56%", up: true },
  { sym: "SBIN", price: "812.45", chg: "-1.20%", up: false },
  { sym: "BHARTIARTL", price: "1,588.30", chg: "+1.75%", up: true },
  { sym: "ITC", price: "445.80", chg: "+0.32%", up: true },
  { sym: "LT", price: "3,624.55", chg: "+0.94%", up: true },
  { sym: "HINDUNILVR", price: "2,412.70", chg: "-0.68%", up: false },
  { sym: "BAJFINANCE", price: "7,185.20", chg: "+2.45%", up: true },
  { sym: "MARUTI", price: "12,940.75", chg: "-0.85%", up: false },
];

export const features = [
  { icon: "bi-graph-up-arrow", title: "Grow Your Wealth", text: "Invest in high-growth markets with smart strategies designed to maximize your long-term returns." },
  { icon: "bi-lightbulb", title: "AI Smart Advisor", text: "Get AI driven insights and expert guidance to make confident financial suggestions." },
  { icon: "bi-shield-check", title: "Secure Platform", text: "Advanced encryption and multi-layer protection keep your investments completely safe." },
  { icon: "bi-credit-card", title: "Instant Payments", text: "Deposit and invest instantly with seamless and secure payment integrations." },
  { icon: "bi-wallet2", title: "Fast Withdrawals", text: "Access your funds anytime with quick and hassle-free withdrawal processes." },
  { icon: "bi-headset", title: "24/7 Support", text: "Our support team is always available to help you whenever you need assistance." },
];

export const reviews = [
  {
    img: "harshad.jpeg",
    name: "Harshad Mehta",
    text: '"Harshad Mehta\'s stock market wisdom: blend astute analysis with calculated risk, navigating the market\'s ebbs and flows."'
  },
  {
    img: "bill.jpeg",
    name: "Warren Buffet",
    text: '"In the stock market maze, wisdom, patience, and knowledge guide decisions toward artful investment."'
  },
  {
    img: "rakesh.jpeg",
    name: "Rakesh Jhunjhunwala",
    text: '"In the realm of stocks, Rakesh Jhunjhunwala crafts wealth through insight, courage, and strategic vision."'
  },
  {
    img: "DP.png",
    name: "Mr Yogendra",
    text: '"The Product is Fantastic and 24/7 Support is Impeccable."'
  },
  {
    img: "harshad.jpeg",
    name: "Harshad Mehta",
    text: '"Harshad Mehta\'s stock market wisdom: blend astute analysis with calculated risk, navigating the market\'s ebbs and flows."'
  },
  {
    img: "bill.jpeg",
    name: "Warren Buffet",
    text: '"In the stock market maze, wisdom, patience, and knowledge guide decisions toward artful investment."'
  },
];

export const charts = [
  { name: "Apple", label: "NASDAQ: AAPL", symbol: "NASDAQ:AAPL" },
  { name: "Microsoft", label: "NASDAQ: MSFT", symbol: "NASDAQ:MSFT" },
  { name: "Google", label: "NASDAQ: GOOGL", symbol: "NASDAQ:GOOGL" },
  { name: "Meta", label: "NASDAQ: META", symbol: "NASDAQ:META" },
  { name: "Tesla", label: "NASDAQ: TSLA", symbol: "NASDAQ:TSLA" },
  { name: "Amazon", label: "NASDAQ: AMZN", symbol: "NASDAQ:AMZN" },
];
