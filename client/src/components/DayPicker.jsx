import { DAYS } from '../utils/date';

// Toggle buttons for days of the week (0 = Sunday)
export default function DayPicker({ value, onChange }) {
  const set = new Set(value);
  const toggle = (d) => {
    const next = new Set(set);
    if (next.has(d)) next.delete(d);
    else next.add(d);
    onChange([...next].sort());
  };
  return (
    <div className="dz-daypicker" role="group" aria-label="Days of the week">
      {DAYS.map((label, d) => (
        <button key={label} type="button" className={set.has(d) ? 'is-on' : ''} aria-pressed={set.has(d)} onClick={() => toggle(d)}>
          {label.slice(0, 2)}
        </button>
      ))}
    </div>
  );
}
