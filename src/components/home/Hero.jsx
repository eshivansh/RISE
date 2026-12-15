/**
 * File: src/components/home/Hero.jsx
 * Landing hero: headline and actions, then a "stage" where the three players (you, bot, coach)
 * sit as animated orbs on a carousel. The tabs or arrows bring a player to the centre.
 * Used by: pages/Home.jsx
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import Orb from "../ui/Orb.jsx";

const players = [
  { key: "you", tab: "You", name: "Trading", text: "Buy and sell with $100,000 of practice money.", to: "/dashboard" },
  { key: "bot", tab: "Nova", name: "Nova, the trading bot", text: "A rule-based bot trades its own $10,000.", to: "/bot" },
  { key: "coach", tab: "Coach", name: "Coach", text: "Explains every trade in plain words.", to: "/dashboard" },
];

const SPOTS = ["is-center", "is-right", "is-left"];

export default function Hero() {
  const [active, setActive] = useState(1);

  function move(step) {
    setActive((active + step + players.length) % players.length);
  }

  return (
    <section className="hm-hero" id="home">
      <div className="hm-hero-top">
        <div className="reveal">
          <h1 className="hm-hero-title">Trade the future</h1>
          <div className="hm-hero-btns">
            <Link to="/login" className="btn btn-primary hm-btn-lg">Launch Terminal</Link>
            <a href="#players" className="btn btn-secondary hm-btn-lg">See how it works</a>
          </div>
        </div>
        <p className="hm-hero-sub reveal">Master the markets with institutional-grade AI, lightning-fast execution, and a community of elite traders.</p>
      </div>

      <div className="hm-stage reveal">
        <div className="hm-tabs" role="tablist" aria-label="Players">
          {players.map((p, i) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={i === active ? "hm-tab is-active" : "hm-tab"}
              onClick={() => setActive(i)}
            >
              <Orb kind={p.key} size="12px" />
              {p.tab}
            </button>
          ))}
        </div>

        <div className="hm-carousel">
          {players.map((p, i) => {
            const spot = SPOTS[(i - active + players.length) % players.length];
            return (
              <div className={"hm-slide " + spot} key={p.key} aria-hidden={spot !== "is-center"}>
                <div className="hm-slide-orb" onClick={() => setActive(i)}>
                  <Orb kind={p.key} live />
                  {spot === "is-center" && (
                    <Link to={p.to} className="hm-play" aria-label={"Open " + p.name}>
                      <i className="bi bi-arrow-up-right" aria-hidden="true"></i>
                    </Link>
                  )}
                </div>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
              </div>
            );
          })}
          <button type="button" className="hm-arrow is-prev" onClick={() => move(-1)} aria-label="Previous player">
            <i className="bi bi-chevron-left" aria-hidden="true"></i>
          </button>
          <button type="button" className="hm-arrow is-next" onClick={() => move(1)} aria-label="Next player">
            <i className="bi bi-chevron-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </section>
  );
}
