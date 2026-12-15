/**
 * File: src/components/ui/StatCard.jsx
 * Reusable label + value card.
 * Used by: components/welcome/WelcomeStats.jsx
 */
export default function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-value">{value}</div>
    </div>
  );
}
