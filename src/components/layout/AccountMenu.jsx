/**
 * File: src/components/layout/AccountMenu.jsx
 * Avatar button in the app header that opens a small dropdown: who is signed in, the landing page, sign out.
 * Closes on outside click, Escape, or after choosing an item.
 * Used by: layout/AppHeader.jsx, dashboard/DashHeader.jsx
 */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";

export default function AccountMenu() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const name = (user && user.name) || "Trader";

  useEffect(() => {
    if (!open) return undefined;
    function onDown(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function signOut() {
    logoutUser();
    navigate("/login", { replace: true });
  }

  return (
    <div className="acct" ref={boxRef}>
      <button
        type="button"
        className="acct-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={"Account menu for " + name}
        onClick={() => setOpen(!open)}
      >
        {name[0].toUpperCase()}
      </button>
      {open && (
        <div className="acct-menu" role="menu">
          <div className="acct-who">
            <strong>{name}</strong>
            <span>{user && user.email}</span>
          </div>
          <Link to="/" role="menuitem" className="acct-item" onClick={() => setOpen(false)}>
            <i className="bi bi-house" aria-hidden="true"></i> RISE home page
          </Link>
          <button type="button" role="menuitem" className="acct-item" onClick={signOut}>
            <i className="bi bi-box-arrow-right" aria-hidden="true"></i> Sign out
          </button>
        </div>
      )}
    </div>
  );
}
