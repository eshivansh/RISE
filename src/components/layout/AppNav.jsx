/**
 * File: src/components/layout/AppNav.jsx
 * Links between the full-screen app pages (Trade, Bot, Missions, Home). The current page is highlighted.
 * Used by: components/dashboard/DashHeader.jsx, components/layout/AppHeader.jsx
 */
import { NavLink } from "react-router-dom";
import "../../styles/appshell.css";

const links = [
  { to: "/welcome", label: "Home", icon: "bi-grid-1x2" },
  { to: "/dashboard", label: "Trade", icon: "bi-graph-up-arrow" },
  { to: "/bot", label: "Nova", icon: "bi-cpu" },
  { to: "/arena", label: "Arena", icon: "bi-trophy" },
  { to: "/missions", label: "Missions", icon: "bi-flag" },
];

export default function AppNav() {
  return (
    <nav className="appnav" aria-label="App pages">
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} className="appnav-link">
          <i className={"bi " + link.icon} aria-hidden="true"></i>
          <span className="appnav-label">{link.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
