import { useTheme } from '../context/ThemeContext';

// Shared Recharts tooltip so every chart looks the same in light and dark mode
export default function ChartTooltip({ active, payload, label, labelFormatter, unit = '' }) {
  const { chart } = useTheme();
  if (!active || !payload?.length) return null;
  return (
    <div className="dz-tooltip" style={{ background: chart.tooltipBg, borderColor: chart.tooltipBorder, color: chart.text }}>
      <div className="dz-tooltip-label">{labelFormatter ? labelFormatter(label) : label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="dz-tooltip-row">
          <span className="dz-dot" style={{ background: p.color || p.payload?.fill }} />
          <span>{p.name}</span>
          <strong>{p.value}{p.unit ?? unit}</strong>
        </div>
      ))}
    </div>
  );
}
