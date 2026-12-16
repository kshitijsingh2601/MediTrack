import { Button } from 'react-bootstrap';
import { fmtTime, nowHM, todayKey } from '../utils/date';
import { FORM_ICONS } from '../utils/constants';

// One dose, drawn as a blister-pack pocket. Taken doses are "popped".
export default function DosePocket({ dose, onMark, busy, compact = false }) {
  const isToday = dose.date === todayKey();
  const overdue = dose.status === 'pending' && (dose.date < todayKey() || (isToday && dose.time < nowHM()));
  const state = dose.status === 'pending' ? (overdue ? 'overdue' : 'pending') : dose.status;

  return (
    <div className={`dz-pocket is-${state} ${compact ? 'is-compact' : ''}`} style={{ '--pill': dose.color }}>
      <div className="dz-pocket-pill" aria-hidden="true">
        {dose.status === 'taken' ? <i className="bi bi-check-lg" /> : dose.status === 'skipped' ? <i className="bi bi-dash-lg" /> : <i className={`bi ${FORM_ICONS[dose.form] || 'bi-capsule'}`} />}
      </div>
      <div className="dz-pocket-info">
        <div className="dz-pocket-time">
          {fmtTime(dose.time)}
          {state === 'overdue' && <span className="dz-chip dz-chip-coral">Overdue</span>}
          {state === 'taken' && dose.takenAt && (
            <span className="dz-chip dz-chip-teal">
              Taken {new Date(dose.takenAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </span>
          )}
          {state === 'skipped' && <span className="dz-chip">Skipped</span>}
        </div>
        <div className="dz-pocket-name">{dose.name} <span>{dose.dosage}</span></div>
        {!compact && (
          <div className="dz-pocket-meta">
            {dose.withFood !== 'Any time' && <span><i className="bi bi-egg-fried" /> {dose.withFood}</span>}
            {dose.instructions && <span><i className="bi bi-info-circle" /> {dose.instructions}</span>}
          </div>
        )}
      </div>
      {onMark && (
        <div className="dz-pocket-actions">
          {dose.status === 'pending' ? (
            <>
              <Button size="sm" variant="primary" disabled={busy} onClick={() => onMark(dose, 'taken')}>Take</Button>
              {!compact && (
                <Button size="sm" variant="outline-secondary" disabled={busy} onClick={() => onMark(dose, 'skipped')}>Skip</Button>
              )}
            </>
          ) : (
            <Button size="sm" variant="link" className="text-body-secondary" disabled={busy} onClick={() => onMark(dose, 'pending')}>Undo</Button>
          )}
        </div>
      )}
    </div>
  );
}
