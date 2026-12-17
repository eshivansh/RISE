<div align="center">

<img src="public/assets/rise32.png" width="72" alt="RISE" />

# RISE

**Learn to trade stocks without risking real money.**

A practice trading app for complete beginners: a virtual $100,000 account, real market prices, a plain-language AI coach, and Nova, an AI companion that trades its own practice money and explains every move.

**Live:** [risetrade.vercel.app](https://risetrade.vercel.app) · Demo login: `demo@rise.com` / `demo1234`

<br />

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?style=flat-square&logo=redux&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-36_tests-6E9F18?style=flat-square&logo=vitest&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000?style=flat-square&logo=vercel&logoColor=white)

</div>

> **Educational demo only.** All money is virtual. Nothing in this app is financial advice.

---

## Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/home.png" alt="Home page" /><br /><b>Home</b></td>
    <td><img src="docs/screenshots/trade.png" alt="Trade page" /><br /><b>Trade</b>: watchlist, chart, buy and sell, AI coach</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/nova.png" alt="Nova page" /><br /><b>Nova</b>: pick a style and test it on past prices</td>
    <td><img src="docs/screenshots/arena.png" alt="Arena page" /><br /><b>Arena</b>: replay real days against Nova</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/learn.png" alt="Learn page" /><br /><b>Learn</b>: the basic words, in plain language</td>
    <td><img src="docs/screenshots/stock.png" alt="Stock page" /><br /><b>Stock</b>: chart, facts and the Kronos forecast</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/overview.png" alt="Overview page" /><br /><b>Overview</b></td>
    <td><img src="docs/screenshots/journal.png" alt="Journal page" /><br /><b>Journal</b></td>
  </tr>
</table>

---

## Pages

| Page | Path | What it does |
| :--- | :--- | :--- |
| Home | `/` | What RISE is, how it works, reviews |
| Login | `/login` | Sign in, create an account, or use the demo account |
| Overview | `/welcome` | Your account, today's biggest moves, watchlist, progress |
| Learn | `/learn` | The 5 words to know first, then a searchable glossary with "Ask the coach" |
| Trade | `/dashboard` | Watchlist, chart, buy and sell, your stocks and trades, first-trade guide, AI coach |
| Stock | `/stock/:symbol` | One stock's chart, facts and Kronos's forecast for next week |
| Nova | `/bot` | Pick Nova's style, test it on past prices, then let it trade |
| Arena | `/arena` | Replay recent real days and trade against Nova, then get a review |
| Missions | `/missions` | Small goals with XP |
| Journal | `/journal` | Notes on each trade: why, how you felt, what to do next time |

A short tour explains the coach, Nova and the basic words the first time you sign in.

---

## How the AI and data work

RISE is a frontend app with no database: your account, portfolio and notes live in the browser (`localStorage`). The only server code is two Vercel serverless functions that keep API keys secret. Both are REST endpoints: plain HTTP `GET`/`POST` returning JSON.

| Feature | Source | Why |
| :--- | :--- | :--- |
| Live price, stock search | `GET /api/market` → **Finnhub**, falling back to **Alpha Vantage**, then **Marketstack** | Finnhub's free plan allows 60 calls a minute; the others are backups |
| Daily price history | **Kronos snapshot** (`public/kronos.json`) for the 13 built-in stocks; `/api/market` (Alpha Vantage, then Marketstack) for others | The snapshot is free and unlimited |
| Nova's decisions | **Kronos** forecast by default, or one of three simple rules | Kronos predicts prices; it cannot explain |
| AI coach | `POST /api/coach` → **Google Gemini** | It explains in plain words and never trades |
| Interactive chart | **TradingView** embed | Free, full-featured chart |

The browser never sees a key. Responses are cached on Vercel's CDN to stay inside free-plan limits.

### Kronos

[Kronos](https://github.com/shiyu-coder/Kronos) is an open-source (MIT) model trained on years of price candles. `kronos/make_snapshot.py` runs Kronos-small on daily prices from Yahoo Finance and writes `public/kronos.json`: the last 100 trading days for 13 stocks, each with a 5-day forecast that only uses data up to that day.

A GitHub Actions workflow (`.github/workflows/kronos-refresh.yml`) refreshes the file every weekday after the US market closes, so the site stays current without anyone's laptop. Details: [kronos/README.md](kronos/README.md).

Kronos leans up or down on some stocks almost every day, so Nova compares each forecast with that stock's usual forecast (the average of its previous 20). It buys when today's forecast is at least 2 points more hopeful than usual, sells when it is 2 points more worried, and otherwise holds. Safety limits (stop loss, take profit, money per trade) always run first.

---

## Concepts used

| Concept | Where |
| :--- | :--- |
| Components and props | `src/components/`, one folder per area, shared pieces in `ui/` |
| Routing, protected routes, lazy loading | `src/App.jsx`, `components/layout/` |
| Context API | `AuthContext` (signed-in user), `ToastContext` |
| Redux Toolkit | `src/store/`: portfolio, watchlist, market, bot, arena, lesson, missions, journal, coach |
| Async thunks and REST calls | `src/api/`, `marketSlice`, `coachSlice` |
| Custom hooks | `useStock`, `usePortfolio`, `useDebounce` and more in `src/hooks/` |
| Controlled forms and validation | Login, sign-up, journal notes, Nova settings |
| Filtering, sorting, pagination | Find a stock table |
| Backtesting and strategy logic | `src/utils/backtest.js`, `strategies.js`, `arena.js` |
| Persistence | Redux state saved to `localStorage` |
| Accessibility | Keyboard focus, ARIA labels, reduced-motion support |
| Tests | Vitest and React Testing Library |

## Tech stack

React 19 · Vite 8 · React Router 7 · Redux Toolkit · plain CSS with custom properties · Bootstrap Icons · Vitest · Vercel serverless functions · Python and PyTorch for Kronos.

---

## Run it locally

Requires Node.js 20 or newer.

```bash
git clone https://github.com/eshivansh/RISE.git
cd RISE
npm install
cp .env.example .env   # add your own keys
npm run dev
```

Open the address Vite prints. The dev server runs the `/api` functions too, using the keys in `.env`. Without keys the app still works with sample prices; search and the coach show a setup message.

| Variable | Free key from |
| :--- | :--- |
| `FINNHUB_API_KEY` | finnhub.io |
| `MARKET_API_KEY` | alphavantage.co |
| `MARKETSTACK_API_KEY` | marketstack.com |
| `GEMINI_API_KEY` | aistudio.google.com |

Never commit `.env`. On Vercel, add the same names as environment variables.

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Run the tests |

## Project structure

```txt
RISE/
├── api/                    Vercel functions: market.js (prices), coach.js (Gemini)
├── kronos/                 Kronos snapshot script and its README
├── .github/workflows/      Daily Kronos refresh
├── docs/screenshots/       README images
├── public/                 Logo, images, kronos.json
└── src/
    ├── App.jsx             Routes
    ├── api/                Browser-side calls to /api and the snapshot
    ├── components/         UI by area: home, auth, dashboard, bot, arena, journal, stock, ui, layout
    ├── context/            Auth and toast contexts
    ├── data/               Stock list, glossary, page content
    ├── hooks/              Custom hooks
    ├── pages/              One file per route
    ├── store/              Redux slices
    ├── styles/             Global and per-page CSS
    └── utils/              Strategies, backtest, Arena logic, formatting
```

---

## Team

| Member | Area |
| :--- | :--- |
| **Shivansh** (lead) | Design, Trade, Nova, Arena, Kronos, API proxy, deploys, reviews |
| **Pari** | Routing, layout, authentication, Login |
| **Aditya** | Home, Overview, Journal |

Branches, commits and pull requests follow [CONTRIBUTING.md](CONTRIBUTING.md).

<div align="center">
<br />

Built by Team RISE for Front End Engineering-II, Chitkara University.

</div>
