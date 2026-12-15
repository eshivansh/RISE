/**
 * File: src/components/welcome/WelcomeHero.jsx
 * Greeting with the time of day, today's date, and quick links to trade or check the bot.
 * Used by: pages/Welcome.jsx
 */
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";

function greeting(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function WelcomeHero() {
  const { user } = useAuth();
  const firstName = user && user.name ? user.name.split(" ")[0] : "Trader";
  const now = new Date();
  const date = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <header className="wl-hero">
      <div>
        <p className="wl-date">{date}</p>
        <h2 className="wl-title">{greeting(now.getHours())}, {firstName}</h2>
      </div>
      <div className="wl-hero-actions">
        <Link to="/dashboard" className="btn btn-primary">Start trading</Link>
        <Link to="/arena" className="btn btn-secondary">Open the Arena</Link>
      </div>
    </header>
  );
}
