import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, ProgressBar } from 'react-bootstrap';
import api, { errMsg } from '../api/client';
import useApi from '../components/useApi';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import DosePocket from '../components/DosePocket';
import EmptyState from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { addDays, fmtDay, partOfDay, todayKey } from '../utils/date';

const PARTS = [
  { name: 'Morning', icon: 'bi-sunrise' },
  { name: 'Afternoon', icon: 'bi-sun' },
  { name: 'Evening', icon: 'bi-sunset' },
  { name: 'Night', icon: 'bi-moon-stars' },
];

export default function Schedule() {
  const [date, setDate] = useState(todayKey());
  const { data, setData, loading, error } = useApi('/doses', { date });
  const [busy, setBusy] = useState(null);
  const notify = useToast();
  const isToday = date === todayKey();

  const mark = async (dose, status) => {
    const key = `${dose.medicineId}${dose.time}`;
    setBusy(key);
    try {
      const res = await api.post('/doses', { medicineId: dose.medicineId, date, time: dose.time, status });
      setData((d) => ({
        ...d,
        doses: d.doses.map((x) =>
          x.medicineId === dose.medicineId && x.time === dose.time
            ? { ...x, status, takenAt: status === 'taken' ? new Date().toISOString() : null, stock: res.data.stock }
            : x.medicineId === dose.medicineId ? { ...x, stock: res.data.stock } : x
        ),
      }));
      const verb = { taken: 'marked as taken', skipped: 'skipped', pending: 'reset' }[status];
      notify(`${dose.name} ${verb}`, status === 'skipped' ? 'warning' : 'success');
    } catch (err) {
      notify(errMsg(err), 'danger');
    } finally {
      setBusy(null);
    }
  };

  const markAll = async (doses) => {
    for (const d of doses) {
      // sequential keeps stock counts correct
      // eslint-disable-next-line no-await-in-loop
      await mark(d, 'taken');
    }
  };

  const doses = data?.doses || [];
  const taken = doses.filter((d) => d.status === 'taken').length;
  const skipped = doses.filter((d) => d.status === 'skipped').length;

  return (
    <div className="dz-page">
      <PageHeader title={isToday ? 'Today’s doses' : fmtDay(date, { weekday: 'long', day: 'numeric', month: 'long' })} subtitle="Tap Take when you’ve had a dose. Stock updates automatically.">
        <div className="dz-datenav">
          <Button variant="outline-secondary" size="sm" onClick={() => setDate(addDays(date, -1))} aria-label="Previous day"><i className="bi bi-chevron-left" /></Button>
          <input type="date" className="form-control form-control-sm" value={date} max={todayKey()} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Pick a date" />
          <Button variant="outline-secondary" size="sm" disabled={isToday} onClick={() => setDate(addDays(date, 1))} aria-label="Next day"><i className="bi bi-chevron-right" /></Button>
          {!isToday && <Button variant="link" size="sm" onClick={() => setDate(todayKey())}>Today</Button>}
        </div>
      </PageHeader>

      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Loader /> : doses.length === 0 ? (
        <EmptyState icon="bi-calendar2-x" title="No doses on this day" text="Medicines you add are scheduled here automatically." action={<Link to="/medicines" className="btn btn-primary">Add a medicine</Link>} />
      ) : (
        <>
          <div className="dz-progress-card">
            <div className="d-flex justify-content-between align-items-baseline mb-2">
              <strong>{taken} of {doses.length} taken</strong>
              <span className="text-body-secondary small">{skipped ? `${skipped} skipped` : ''}</span>
            </div>
            <ProgressBar>
              <ProgressBar now={(taken / doses.length) * 100} variant="primary" />
              <ProgressBar now={(skipped / doses.length) * 100} variant="secondary" />
            </ProgressBar>
          </div>

          {PARTS.map((part) => {
            const list = doses.filter((d) => partOfDay(d.time) === part.name);
            if (!list.length) return null;
            const open = list.filter((d) => d.status === 'pending');
            return (
              <section key={part.name} className="dz-part">
                <header>
                  <h2><i className={`bi ${part.icon}`} /> {part.name}</h2>
                  {open.length > 1 && (
                    <Button size="sm" variant="outline-primary" disabled={!!busy} onClick={() => markAll(open)}>Take all {open.length}</Button>
                  )}
                </header>
                <div className="dz-pocket-list">
                  {list.map((d) => (
                    <DosePocket key={`${d.medicineId}${d.time}`} dose={d} onMark={mark} busy={busy === `${d.medicineId}${d.time}`} />
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
