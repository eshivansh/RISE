/**
 * File: src/components/layout/AppHeader.jsx
 * Top bar for the full-screen pages (Bot, Missions, Stock page): logo, page title in the middle, page links.
 * Used by: pages/Bot.jsx, pages/Missions.jsx, pages/StockDetail.jsx
 */
import { Link } from "react-router-dom";
import AppNav from "./AppNav.jsx";
import "../../styles/dashboardpage.css";
import Logo from "../ui/Logo.jsx";
import AccountMenu from "./AccountMenu.jsx";

export default function AppHeader({ title }) {
  return (
    <header className="site-header">
      <div className="site-header-inner header-container">
        <Link to="/" className="brand">
          <Logo showName={false} />
          <span className="brand-title">RISE</span>
        </Link>

        <h1 className="appshell-title">{title}</h1>

        <div className="header-actions">
          <AppNav />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
