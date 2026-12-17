"""Build public/kronos.json: real daily prices plus a Kronos forecast for every day.

Each day's forecast only sees the candles up to that day, so the bot never
looks ahead when it replays the past in the backtest or the Arena.

Run from the repo root:
    python kronos/make_snapshot.py --kronos-src D:/Tools/kronos-src
"""

import argparse
import json
import sys
import time
from datetime import date
from pathlib import Path

import pandas as pd
import yfinance as yf

SYMBOLS = ["AAPL", "GOOGL", "NVDA", "MSFT", "META", "AMZN", "WMT", "TSLA", "F", "BA", "LMT", "JPM", "V"]
DAYS = 100
CONTEXT = 400
HORIZON = 5
OUT = Path(__file__).resolve().parent.parent / "public" / "kronos.json"


def load_candles(symbol):
    df = yf.Ticker(symbol).history(period="3y", interval="1d", auto_adjust=True)
    df = df.rename(columns=str.lower)[["open", "high", "low", "close", "volume"]].dropna()
    df.index = df.index.tz_localize(None)
    return df


def future_days(last, n):
    return pd.Series(pd.bdate_range(last + pd.Timedelta(days=1), periods=n))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--kronos-src", required=True, help="folder of the cloned shiyu-coder/Kronos repo")
    parser.add_argument("--days", type=int, default=DAYS)
    parser.add_argument("--samples", type=int, default=1)
    # A lower temperature keeps one-sample forecasts close to the model's most likely path.
    parser.add_argument("--temperature", type=float, default=0.6)
    args = parser.parse_args()

    sys.path.insert(0, args.kronos_src)
    from model import Kronos, KronosPredictor, KronosTokenizer

    tokenizer = KronosTokenizer.from_pretrained("NeoQuasar/Kronos-Tokenizer-base")
    model = Kronos.from_pretrained("NeoQuasar/Kronos-small")
    predictor = KronosPredictor(model, tokenizer, device="cpu", max_context=512)

    candles = {s: load_candles(s) for s in SYMBOLS}
    candles = {s: df for s, df in candles.items() if len(df) >= CONTEXT + args.days}
    symbols = list(candles)
    start = time.time()

    points = {s: [] for s in symbols}
    upcoming = {}
    for j in range(args.days):
        windows, xs, ys = [], [], []
        for s in symbols:
            end = len(candles[s]) - args.days + j + 1
            window = candles[s].iloc[end - CONTEXT:end]
            windows.append(window.reset_index(drop=True))
            xs.append(pd.Series(window.index))
            ys.append(future_days(window.index[-1], HORIZON))
        preds = predictor.predict_batch(windows, xs, ys, pred_len=HORIZON, T=args.temperature, top_p=0.9, sample_count=args.samples, verbose=False)

        for s, window, x, pred in zip(symbols, windows, xs, preds):
            close = float(window["close"].iloc[-1])
            change = (float(pred["close"].iloc[-1]) - close) / close * 100
            points[s].append({"date": str(x.iloc[-1].date()), "close": round(close, 2), "forecast": round(change, 2)})
            upcoming[s] = [round(float(c), 2) for c in pred["close"]]
        print(f"day {j + 1}/{args.days}  {time.time() - start:.0f}s", flush=True)

    snapshot = {
        "model": "Kronos-small",
        "temperature": args.temperature,
        "madeOn": str(date.today()),
        "horizonDays": HORIZON,
        "symbols": {s: {"points": points[s], "next": upcoming[s]} for s in symbols},
    }
    OUT.write_text(json.dumps(snapshot, separators=(",", ":")))
    print("wrote", OUT, f"{len(symbols)} stocks in {time.time() - start:.0f}s")


if __name__ == "__main__":
    main()
