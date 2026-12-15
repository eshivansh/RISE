import { Link } from "react-router-dom";
import { money, percent } from "../../utils/format.js";
import Orb from "./Orb.jsx";

export default function PlayerCard({ kind, name, badge, to, value, change, meta, children }) {
  const Tag = to ? Link : "div";
  return (
    <Tag to={to} className={"card player-card" + (to ? " is-link" : "")}>
      <div className="player-card-head">
        <Orb kind={kind} size="36px" />
        <span>{name}</span>
        {badge && <span className="pill">{badge}</span>}
      </div>
      <p className="player-card-value">{typeof value === "number" ? money(value) : value}</p>
      {change !== undefined && <p className={change < 0 ? "dn" : "up"}>{percent(change)} since start</p>}
      {children}
      {meta && <p className="muted-sm">{meta}</p>}
    </Tag>
  );
}
