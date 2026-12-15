/**
 * File: src/components/home/Players.jsx
 * "How it works": real screenshots of the Trade page (you and the coach) and the Bot page,
 * each in a soft stage frame with a short caption.
 * Used by: pages/Home.jsx
 */
import Orb from "../ui/Orb.jsx";

const shots = [
  {
    key: "you",
    title: "Trade and ask the coach",
    text: "Pick a stock, read its chart, buy or sell with practice money. The coach beside you explains each move in plain words.",
    img: "/assets/screens/trade.png",
    look: "is-nebula",
    alt: "The RISE Trade page: watchlist, AAPL chart, buy and sell buttons, and the coach chat",
  },
  {
    key: "bot",
    title: "Build and test a trading bot",
    text: "Choose a strategy and risk limits, replay the last 100 days, then let the bot trade its own $10,000.",
    img: "/assets/screens/bot.png",
    look: "is-ember",
    alt: "The RISE Bot page: bot wallet, strategy choices and a backtest chart",
  },
];

export default function Players() {
  return (
    <section className="hm-section" id="players">
      <div className="hm-section-head reveal">
        <p className="hm-eyebrow">How it works</p>
        <h2 className="hm-h2">Learn by doing, next to a bot and a coach</h2>
      </div>
      <div className="hm-shots">
        {shots.map((s) => (
          <article className="hm-shot reveal" key={s.key}>
            <div className={"hm-shot-stage galaxy " + s.look}>
              <img src={s.img} alt={s.alt} loading="lazy" />
            </div>
            <div className="hm-shot-text">
              <Orb kind={s.key} size="22px" />
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
