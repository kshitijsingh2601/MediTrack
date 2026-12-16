import { useMemo, useState } from 'react';
import { Alert, Button, Col, Dropdown, Row } from 'react-bootstrap';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../api/client';
import useApi from '../components/useApi';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import RoutineFormModal from '../components/RoutineFormModal';
import ChartTooltip from '../components/ChartTooltip';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { ROUTINE_CATEGORIES } from '../utils/constants';
import { addDays, daysLabel, fmtTime, fromKey, shortDay, todayKey, weekdayLetter } from '../utils/date';

const isScheduled = (r, key) => (r.days?.length ? r.days : [0, 1, 2, 3, 4, 5, 6]).includes(fromKey(key).getDay());

export default function Routines() {
  const today = todayKey();
  const { data, setData, loading, error } = useApi('/routines', { date: today });
  const notify = useToast();
  const { chart } = useTheme();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)), [today]);
  const routines = data || [];
  const active = routines.filter((r) => r.active);
  const todays = active.filter((r) => r.scheduledToday);
  const doneToday = todays.filter((r) => r.completedToday).length;

  const chartData = week.map((date) => {
    const sched = active.filter((r) => isScheduled(r, date));
    return { date, done: sched.filter((r) => r.completions.includes(date)).length, total: sched.length };
  });

  const replace = (r) => setData((d) => d.map((x) => (x._id === r._id ? r : x)));

  const toggle = async (r, date = today) => {
    try {
      const res = await api.post(`/routines/${r._id}/toggle`, { date }, { params: { date: today } });
      const fresh = res.data;
      replace(fresh);
      if (date === today && fresh.completedToday) notify(`${r.title} done${fresh.streak > 1 ? `, ${fresh.streak}-day streak` : ''}`);
    } catch (err) {
      notify(errMsg(err), 'danger');
    }
  };

  const save = async (form) => {
    try {
      if (editing === 'new') {
        const res = await api.post('/routines', form, { params: { date: today } });
        setData((d) => [...d, res.data]);
        notify(`${res.data.title} added`);
      } else {
        const res = await api.put(`/routines/${editing._id}`, form, { params: { date: today } });
        replace(res.data);
        notify('Changes saved');
      }
      setEditing(null);
    } catch (err) {
      throw new Error(errMsg(err));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/routines/${deleting._id}`);
      setData((d) => d.filter((x) => x._id !== deleting._id));
      notify(`${deleting.title} deleted`);
      setDeleting(null);
    } catch (err) {
      notify(errMsg(err), 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="dz-page">
      <PageHeader title="Routines" subtitle="Daily habits that support your treatment. Tap a day to tick it off.">
        <Button onClick={() => setEditing('new')}><i className="bi bi-plus-lg me-1" /> Add routine</Button>
      </PageHeader>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Loader /> : routines.length === 0 ? (
        <EmptyState icon="bi-arrow-repeat" title="Build your first routine" text="A walk, a glass of water, a blood sugar check — small habits that add up."
          action={<Button onClick={() => setEditing('new')}>Add routine</Button>} />
      ) : (
        <Row className="g-3">
          <Col lg={8}>
            <Panel title="Today" subtitle={`${doneToday} of ${todays.length} done`}>
              <div className="dz-routines">
                {routines.map((r) => {
                  const cat = ROUTINE_CATEGORIES[r.category] || ROUTINE_CATEGORIES.Other;
                  return (
                    <div key={r._id} className={`dz-routine ${r.completedToday ? 'is-done' : ''} ${!r.active ? 'is-paused' : ''}`} style={{ '--cat': cat.color }}>
                      <button type="button" className="dz-check" disabled={!r.active || !r.scheduledToday} onClick={() => toggle(r)}
                        aria-pressed={r.completedToday} aria-label={`Mark ${r.title} ${r.completedToday ? 'not done' : 'done'} today`}>
                        <i className={`bi ${r.completedToday ? 'bi-check-lg' : cat.icon}`} />
                      </button>
                      <div className="dz-routine-main">
                        <div className="dz-routine-title">
                          <strong>{r.title}</strong>
                          {r.streak > 1 && <span className="dz-streak"><i className="bi bi-fire" /> {r.streak}</span>}
                        </div>
                        <div className="dz-routine-meta">
                          {[r.time && fmtTime(r.time), daysLabel(r.days), !r.active && 'Paused', r.active && !r.scheduledToday && 'Not today'].filter(Boolean).join(', ')}
                        </div>
                      </div>
                      <div className="dz-week" aria-label="Last 7 days">
                        {week.map((k) => {
                          const sched = isScheduled(r, k);
                          const done = r.completions.includes(k);
                          return (
                            <button key={k} type="button" disabled={!sched || !r.active} onClick={() => toggle(r, k)}
                              className={`${done ? 'is-done' : ''} ${!sched ? 'is-off' : ''} ${k === today ? 'is-today' : ''}`}
                              aria-label={`${shortDay(k)}: ${done ? 'done' : sched ? 'not done' : 'not scheduled'}`}>
                              {weekdayLetter(k)}
                            </button>
                          );
                        })}
                      </div>
                      <Dropdown align="end">
                        <Dropdown.Toggle as="button" className="dz-icon-btn dz-no-caret" aria-label={`Actions for ${r.title}`}>
                          <i className="bi bi-three-dots-vertical" />
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => setEditing(r)}><i className="bi bi-pencil me-2" />Edit</Dropdown.Item>
                          <Dropdown.Item className="text-danger" onClick={() => setDeleting(r)}><i className="bi bi-trash me-2" />Delete</Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </div>
                  );
                })}
              </div>
            </Panel>
          </Col>
          <Col lg={4}>
            <Panel title="Last 7 days" subtitle="Routines completed each day" className="h-auto">
              <div style={{ height: 240 }}>
                <ResponsiveContainer>
                  <BarChart data={chartData} margin={{ top: 10, right: 4, left: -24, bottom: 0 }}>
                    <CartesianGrid stroke={chart.grid} vertical={false} />
                    <XAxis dataKey="date" tickFormatter={weekdayLetter} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: chart.grid, opacity: 0.4 }} content={<ChartTooltip labelFormatter={shortDay} />} />
                    <Bar dataKey="total" name="Scheduled" fill={chart.muted} radius={[6, 6, 0, 0]} />
                    <Bar dataKey="done" name="Done" fill={chart.violet} radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Panel>
            <Panel title="Best streaks" className="mt-3 h-auto">
              <ul className="dz-list">
                {[...active].sort((a, b) => b.streak - a.streak).slice(0, 4).map((r) => (
                  <li key={r._id}>
                    <i className={`bi ${(ROUTINE_CATEGORIES[r.category] || ROUTINE_CATEGORIES.Other).icon}`} style={{ color: (ROUTINE_CATEGORIES[r.category] || ROUTINE_CATEGORIES.Other).color }} />
                    <span className="flex-grow-1">{r.title}</span>
                    <strong>{r.streak} day{r.streak === 1 ? '' : 's'}</strong>
                  </li>
                ))}
              </ul>
            </Panel>
          </Col>
        </Row>
      )}

      <RoutineFormModal show={!!editing} routine={editing === 'new' ? null : editing} onHide={() => setEditing(null)} onSave={save} />
      <ConfirmModal show={!!deleting} title={`Delete ${deleting?.title}?`} body="Its completion history will be deleted too." onHide={() => setDeleting(null)} onConfirm={remove} busy={busy} />
    </div>
  );
}
