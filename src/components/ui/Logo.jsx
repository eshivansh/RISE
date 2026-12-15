/**
 * File: src/components/ui/Logo.jsx
 * The RISE logo (eagle over rising bars) and the name.
 * Used by: AppHeader, DashHeader, HomeNavbar, HomeFooter, Login
 */
export default function Logo({ large = false, showName = true }) {
  return (
    <>
      <img className={large ? "rise-logo is-large" : "rise-logo"} src="/assets/image.png" alt="" />
      {showName && <span className="brand-title">RISE</span>}
    </>
  );
}
