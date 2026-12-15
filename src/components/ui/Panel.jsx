export default function Panel({ title, action, className = "", children }) {
  return (
    <section className={"card panel " + className}>
      {(title || action) && (
        <header className="panel-head">
          {title && <h3>{title}</h3>}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
