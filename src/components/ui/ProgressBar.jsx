export default function ProgressBar({ value, max, label, tone = "rise" }) {
  return (
    <div className={"progress is-" + tone} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span style={{ width: (value / max) * 100 + "%" }}></span>
    </div>
  );
}
