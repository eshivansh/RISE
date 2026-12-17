export default function InfoTip({ text }) {
  return (
    <span className="info-tip" tabIndex={0} role="note" aria-label={text}>
      <i className="bi bi-info" aria-hidden="true"></i>
      <span className="info-tip-text" aria-hidden="true">{text}</span>
    </span>
  );
}
