/**
 * File: src/components/home/HomeNavbar.jsx
 * Sticky top bar of the landing page: logo, section links, log in and get started.
 * Used by: pages/Home.jsx
 */
import { Link } from "react-router-dom";
import Logo from "../ui/Logo.jsx";

export default function HomeNavbar() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand">
          <Logo showName={false} />
          <span className="brand-title">RISE</span>
        </Link>
        <nav className="hm-nav-links" aria-label="Page sections">
          <a href="#features">Features</a>
          <a href="#players">How it works</a>
          <a href="#graphs">Markets</a>
          <a href="#reviews">Reviews</a>
        </nav>
        <div className="hm-nav-actions">
          <Link to="/login" className="btn btn-secondary hm-hide-sm">Log in</Link>
          <Link to="/login" className="btn btn-primary">Get started</Link>
        </div>
      </div>
    </header>
  );
}
