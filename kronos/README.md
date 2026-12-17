# Kronos forecasts

The "Ask Kronos" style and the stock page's forecast panel read `public/kronos.json`. `make_snapshot.py` builds that file.

- **Model:** [Kronos-small](https://github.com/shiyu-coder/Kronos) (MIT license), a 24.7M-parameter model trained on candlestick data from many markets.
- **Input:** about 3 years of daily candles per stock, from Yahoo Finance.
- **Output:**
  - For each of the last 100 trading days, the forecast change over the next 5 days. Each forecast uses only the 400 candles up to that day, so the backtest and the Arena never see the future.
  - A 5-day price path from the latest close.

Vercel cannot run PyTorch, so the forecasts are made ahead of time and the JSON is committed. The app shows the date the forecast was made.

## Daily refresh

`.github/workflows/kronos-refresh.yml` runs on GitHub's servers every weekday at 22:30 UTC, after the US market closes. It also has a "Run workflow" button on the Actions tab. It rebuilds `public/kronos.json` and commits it to `main`. If the repository has a `VERCEL_TOKEN` secret, it also redeploys the site; a Vercel project linked to the GitHub repo redeploys on its own.

## Refresh the forecasts

This needs Python 3.10+ and about 2 GB of disk for PyTorch. A GPU is not needed.

```bash
git clone https://github.com/shiyu-coder/Kronos.git ../kronos-src
python -m venv ../kronos-venv
../kronos-venv/Scripts/pip install torch --index-url https://download.pytorch.org/whl/cpu
../kronos-venv/Scripts/pip install -r kronos/requirements.txt
../kronos-venv/Scripts/python kronos/make_snapshot.py --kronos-src ../kronos-src
```

On macOS or Linux, use `bin/` instead of `Scripts/`. Then commit `public/kronos.json`.
