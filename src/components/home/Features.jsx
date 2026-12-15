/**
 * File: src/components/home/Features.jsx
 * Grid of platform features from data/homeContent.js.
 * Used by: pages/Home.jsx
 */
import { features } from "../../data/homeContent.js";

const LOOKS = ["is-nebula", "is-ember", "is-aurora", "is-deep", "is-aurora", "is-nebula"];

export default function Features() {
  return (
    <section className="hm-section" id="features">
      <div className="hm-section-head reveal">
        <p className="hm-eyebrow">Platform features</p>
        <h2 className="hm-h2">Everything you need to grow</h2>
      </div>
      <div className="hm-features">
        {features.map((f, i) => (
          <article className="hm-feature reveal" key={f.title}>
            <span className={"hm-feature-icon galaxy " + LOOKS[i % LOOKS.length]}><i className={"bi " + f.icon} aria-hidden="true"></i></span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
