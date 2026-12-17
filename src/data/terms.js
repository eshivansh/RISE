export const basics = [
  { word: "Share", plain: "A tiny piece of a company. Prices go up and down all day." },
  { word: "Buy and sell", plain: "Buy shares when you think the price will rise. Sell them later. Sell higher than you paid and you made a profit." },
  { word: "Portfolio", plain: "Everything you own: your shares plus your cash. You start with $100,000 of practice money." },
  { word: "Profit and loss", plain: "How much you are up (green) or down (red) compared with what you paid." },
  { word: "Risk", plain: "Any trade can lose money. Spreading money over a few stocks and selling early when a trade goes wrong keeps losses small." },
];

export const termGroups = [
  {
    title: "The basics",
    terms: [
      { word: "Stock (share)", plain: "A tiny piece of a company. Own one share of Apple and you own a very small part of Apple.", example: "1 share of AAPL at $230 costs $230." },
      { word: "Ticker symbol", plain: "The short code for a company on the stock market.", example: "AAPL is Apple, TSLA is Tesla." },
      { word: "Price", plain: "What one share costs right now. It changes all day as people buy and sell." },
      { word: "Buy", plain: "Spend money to own shares. You hope the price goes up." },
      { word: "Sell", plain: "Give your shares back for money. If the price is higher than what you paid, you made a profit." },
      { word: "Practice money", plain: "RISE gives you $100,000 that is not real. You can learn without losing anything." },
    ],
  },
  {
    title: "Your account",
    terms: [
      { word: "Portfolio", plain: "Everything you own: your shares plus your cash." },
      { word: "Watchlist", plain: "Stocks you want to keep an eye on. Nova only trades stocks on your watchlist." },
      { word: "Profit and loss", plain: "How much you are up or down. Green means you made money, red means you lost some." },
      { word: "Percent change", plain: "How much a price moved, compared with where it started.", example: "$100 to $105 is +5%." },
      { word: "Average cost", plain: "What you paid per share on average, if you bought at different prices." },
    ],
  },
  {
    title: "Reading the market",
    terms: [
      { word: "Trend", plain: "The general direction of a price over weeks: mostly up, mostly down, or flat." },
      { word: "Dip", plain: "A short drop in price. Some traders buy dips, hoping the price comes back." },
      { word: "Momentum", plain: "A price that keeps moving the same way, like a ball rolling downhill." },
      { word: "Volatility", plain: "How wildly a price jumps around. More volatile means bigger swings, both up and down." },
      { word: "Candlestick", plain: "One bar on a chart that shows a day's opening, highest, lowest and closing price." },
    ],
  },
  {
    title: "Staying safe",
    terms: [
      { word: "Risk", plain: "The chance of losing money. Higher possible gains usually come with higher risk." },
      { word: "Safety exit (stop loss)", plain: "An automatic sell if a stock falls a set amount, so one loss stays small.", example: "Bought at $100 with a 5% safety exit: sell at $95." },
      { word: "Lock in gains (take profit)", plain: "An automatic sell once a stock is up a set amount, so a win is not given back." },
      { word: "Diversification", plain: "Spreading money over several stocks so one bad pick does not hurt too much." },
    ],
  },
  {
    title: "Nova and the coach",
    terms: [
      { word: "Coach", plain: "An AI you can ask anything, in plain words. It lives on the Trade page and explains, it never trades." },
      { word: "Nova", plain: "Your AI companion. It trades its own $10,000 by a style you pick and tells you why it made each move." },
      { word: "Strategy (style)", plain: "A fixed rule for when to buy and sell, like \"buy after a sharp fall\"." },
      { word: "Backtest", plain: "Replaying a style on past prices to see how it would have done. Past results do not promise future ones." },
      { word: "Kronos forecast", plain: "A guess about the next week's prices from Kronos, an AI model trained on years of market data. It is a guess, not a promise." },
    ],
  },
];
