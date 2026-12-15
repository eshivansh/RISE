/**
 * File: src/components/home/About.jsx
 * Mission section: why RISE was built, with a product image.
 * Used by: pages/Home.jsx
 */
import { Link } from "react-router-dom";

export default function About() {
  return (
    <section className="hm-section hm-about" id="about">
      <div className="hm-about-text reveal">
        <p className="hm-eyebrow">Our mission</p>
        <h2 className="hm-h2">Built by traders, for traders</h2>
        <p>RISE was built from the ground up with one belief: that sophisticated market tools shouldn't be reserved for Wall Street. We've democratized access to institutional-grade intelligence.</p>
        <p>From AI-driven trade coaching to real-time market feeds, every feature is engineered to give you an edge — whether you're making your first trade or your ten-thousandth.</p>
        <p>Our platform adapts to you. The more you use RISE, the smarter it gets at anticipating your needs, flagging your opportunities, and protecting your positions.</p>
        <Link to="/login" className="btn btn-primary hm-btn-lg">Join RISE today</Link>
      </div>
      <div className="hm-about-visual reveal">
        <img src="/assets/image2.jpeg" alt="Trading charts on a screen" loading="lazy" />
      </div>
    </section>
  );
}
