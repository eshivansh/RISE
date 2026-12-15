export default function Modal({ title, className = "", children }) {
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className={"modal-box " + className}>
        <h2 id="modal-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}
