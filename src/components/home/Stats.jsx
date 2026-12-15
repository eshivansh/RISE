/**
 * File: src/components/home/Stats.jsx
 * Row of headline numbers.
 * Used by: pages/Home.jsx
 */
const stats = [
  { value: "500K+", label: "Active traders" },
  { value: "₹100 Cr", label: "Volume traded" },
  { value: "99.9%", label: "Uptime" },
];

export default function Stats() {
  return (
    <section className="hm-stats reveal" aria-label="RISE in numbers">
      {stats.map((s) => (
        <div className="hm-stat" key={s.label}>
          <strong>{s.value}</strong>
          <span>{s.label}</span>
        </div>
      ))}
    </section>
  );
}
