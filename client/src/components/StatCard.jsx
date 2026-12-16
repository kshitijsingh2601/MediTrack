export default function StatCard({ icon, label, value, hint, tone = 'teal' }) {
  return (
    <div className={`dz-stat dz-tone-${tone}`}>
      <div className="dz-stat-icon"><i className={`bi ${icon}`} /></div>
      <div className="dz-stat-body">
        <div className="dz-stat-value">{value}</div>
        <div className="dz-stat-label">{label}</div>
        {hint && <div className="dz-stat-hint">{hint}</div>}
      </div>
    </div>
  );
}
