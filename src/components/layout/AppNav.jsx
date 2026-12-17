import { NavLink } from "react-router-dom";
import "../../styles/appshell.css";

const links = [
  { to: "/welcome", label: "Home", icon: "bi-grid-1x2" },
  { to: "/dashboard", label: "Trade", icon: "bi-graph-up-arrow" },
  { to: "/bot", label: "Nova", icon: "bi-cpu" },
  { to: "/arena", label: "Arena", icon: "bi-trophy" },
  { to: "/missions", label: "Missions", icon: "bi-flag" },
  { to: "/journal", label: "Journal", icon: "bi-journal-text" },
  { to: "/learn", label: "Learn", icon: "bi-book" },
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
