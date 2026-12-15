/**
 * File: src/components/home/HomeFooter.jsx
 * Landing page footer: logo, short description and link columns.
 * Used by: pages/Home.jsx
 */
import { Link } from "react-router-dom";
import Logo from "../ui/Logo.jsx";

export default function HomeFooter() {
  return (
    <footer className="hm-footer">
      <div className="hm-footer-grid">
        <div>
          <Link to="/" className="brand"><Logo /></Link>
          <p className="hm-footer-desc">The next-generation trading platform built on AI, speed, and unwavering security. Your wealth starts here.</p>
        </div>
        <nav aria-label="Navigate">
          <h3>Navigate</h3>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#reviews">Reviews</a>
          <a href="#graphs">Markets</a>
        </nav>
        <nav aria-label="Account">
          <h3>Account</h3>
          <Link to="/login">Sign in</Link>
          <Link to="/login">Register</Link>
          <a href="#">Privacy policy</a>
          <a href="#">Terms</a>
        </nav>
        <nav aria-label="Contact">
          <h3>Contact</h3>
          <a href="mailto:info@rise.com">info@rise.com</a>
          <a href="#">GitHub</a>
          <a href="#">Instagram</a>
        </nav>
      </div>
      <p className="hm-footer-bottom">Developed by Team RISE. All rights reserved.</p>
    </footer>
  );
}
