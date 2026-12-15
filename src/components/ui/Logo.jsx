export default function Logo({ large = false, showName = true }) {
  return (
    <>
      <img className={large ? "rise-logo is-large" : "rise-logo"} src="/assets/image.png" alt="" />
      {showName && <span className="brand-title">RISE</span>}
    </>
  );
}
