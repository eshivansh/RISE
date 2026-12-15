/**
 * File: src/components/home/CtaBanner.jsx
 * Closing call to action on a grainy brand-gradient panel.
 * Used by: pages/Home.jsx
 */
import { Link } from "react-router-dom";

export default function CtaBanner() {
  return (
    <section className="hm-cta galaxy is-ember reveal">
      <h2>Ready to rise?</h2>
      <p>Join thousands of traders who have already upgraded their intelligence. No credit card required to start your journey.</p>
      <Link to="/login" className="btn hm-btn-lg hm-cta-btn">Create free account</Link>
    </section>
  );
}
