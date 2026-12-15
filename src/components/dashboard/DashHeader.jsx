/**
 * File: src/components/dashboard/DashHeader.jsx
 * Dashboard top bar: logo, stock search, risk info and page links.
 * Used by: pages/Dashboard.jsx
 */
import { Link } from "react-router-dom";
import SymbolSearch from "./SymbolSearch.jsx";
import AppNav from "../layout/AppNav.jsx";
import Logo from "../ui/Logo.jsx";
import AccountMenu from "../layout/AccountMenu.jsx";

export default function DashHeader({ onPick, onRiskInfo }) {
  return (
    <header className="site-header">
      <div className="site-header-inner header-container">
        <Link to="/" className="brand">
          <Logo showName={false} />
          <span className="brand-title">RISE</span>
        </Link>

        <SymbolSearch onPick={onPick} />

        <div className="header-actions">
          <button type="button" className="risk-link" onClick={onRiskInfo}>
            <i className="bi bi-exclamation-triangle" aria-hidden="true"></i>
            <span className="appnav-label">Risk info</span>
          </button>
          <AppNav />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
