/**
 * File: src/components/welcome/TradingTips.jsx
 * Three short beginner lessons on grainy gradient cards.
 * Used by: pages/Welcome.jsx
 */
const tips = [
  { title: "Start with focus", text: "Pick one stock and read its chart before you trade.", look: "is-nebula" },
  { title: "Risk first", text: "Decide how much you can lose before you buy. A stop-loss does this for you.", look: "is-ember" },
  { title: "Learn from the bot", text: "The bot writes down why it buys and sells. Compare its reasons with yours in the Arena.", look: "is-aurora" },
];

export default function TradingTips() {
  return (
    <section className="wl-tips" aria-label="Tips for beginners">
      {tips.map((t) => (
        <article className={"wl-tip galaxy " + t.look} key={t.title}>
          <h3>{t.title}</h3>
          <p>{t.text}</p>
        </article>
      ))}
    </section>
  );
}
