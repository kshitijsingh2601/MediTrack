import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Col, Row } from 'react-bootstrap';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../api/client';
import useApi from '../components/useApi';
import Loader from '../components/Loader';
import Panel from '../components/Panel';
import StatCard from '../components/StatCard';
import DosePocket from '../components/DosePocket';
import ProgressRing from '../components/ProgressRing';
import ChartTooltip from '../components/ChartTooltip';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { greeting, shortDay, todayKey, weekdayLetter } from '../utils/date';
import { HEALTH_TYPES, MED_COLORS, fmtReading } from '../utils/constants';

export default function Dashboard() {
  const { user } = useAuth();
  const { chart } = useTheme();
  const notify = useToast();
  const { data, loading, error, reload } = useApi('/dashboard', { date: todayKey() });
  const [busy, setBusy] = useState(null);

  const mark = async (dose, status) => {
    setBusy(`${dose.medicineId}${dose.time}`);
    try {
      await api.post('/doses', { medicineId: dose.medicineId, date: dose.date, time: dose.time, status });
      if (status === 'taken') notify(`${dose.name} marked as taken`);
      await reload(true);
    } catch (err) {
      notify(errMsg(err), 'danger');
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <Loader />;
  if (error) return <Alert variant="danger">{error}</Alert>;

  const { summary: s, todayDoses, trend7, lowStock, medicinesByForm, latestVitals } = data;
  const pct = s.dosesTotal ? (s.dosesTaken / s.dosesTotal) * 100 : 0;
  const pending = todayDoses.filter((d) => d.status === 'pending');
  const firstName = user?.name?.split(' ')[0];

  return (
    <div className="dz-page">
      <section className="dz-hero">
        <div className="dz-hero-text">
          <h1>{greeting()}, {firstName}.</h1>
          <p>
            {s.dosesTotal === 0
              ? 'Nothing scheduled today. Add a medicine to build your schedule.'
              : pending.length === 0
                ? 'All of today’s doses are done. Nice work.'
                : `${pending.length} of ${s.dosesTotal} doses left today.`}
          </p>
        </div>
        <div className="dz-hero-body">
          <ProgressRing value={pct} label={`${s.dosesTaken}/${s.dosesTotal}`} sub="doses taken" />
          <div className="dz-strip" aria-label="Today’s doses">
            {todayDoses.length === 0 && <span className="text-body-secondary small">No doses today</span>}
            {todayDoses.map((d) => (
              <span key={`${d.medicineId}${d.time}`} className={`dz-strip-pocket is-${d.status}`} style={{ '--pill': d.color }} title={`${d.time} ${d.name} – ${d.status}`} />
            ))}
          </div>
        </div>
      </section>

      <Row className="g-3 mb-3">
        <Col xs={6} xl={3}><StatCard icon="bi-graph-up-arrow" label="Adherence, last 7 days" value={s.adherence7 == null ? '–' : `${s.adherence7}%`} hint={s.adherence30 != null ? `${s.adherence30}% over 30 days` : null} /></Col>
        <Col xs={6} xl={3}><StatCard icon="bi-capsule-pill" tone="blue" label="Active medicines" value={s.activeMedicines} /></Col>
        <Col xs={6} xl={3}><StatCard icon="bi-arrow-repeat" tone="violet" label="Routines done today" value={`${s.routinesDone}/${s.routinesTotal}`} /></Col>
        <Col xs={6} xl={3}><StatCard icon="bi-box-seam" tone={lowStock.length ? 'coral' : 'teal'} label="Need a refill" value={lowStock.length} hint={lowStock.length ? 'Running low' : 'Stock looks good'} /></Col>
      </Row>

      <Row className="g-3">
        <Col lg={7}>
          <Panel title="Up next" subtitle="Doses still to take today" action={<Link to="/schedule" className="dz-link">Full schedule</Link>}>
            {pending.length === 0 ? (
              <EmptyState icon="bi-check2-circle" title="You’re all caught up" text="Doses you still need to take today appear here." />
            ) : (
              <div className="dz-pocket-list">
                {pending.slice(0, 5).map((d) => (
                  <DosePocket key={`${d.medicineId}${d.time}`} dose={d} compact onMark={mark} busy={busy === `${d.medicineId}${d.time}`} />
                ))}
              </div>
            )}
          </Panel>
        </Col>
        <Col lg={5}>
          <Panel title="This week" subtitle="Share of scheduled doses taken">
            <div style={{ height: 220 }}>
              <ResponsiveContainer>
                <AreaChart data={trend7} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="adh" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chart.primary} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={chart.primary} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={chart.grid} vertical={false} />
                  <XAxis dataKey="date" tickFormatter={weekdayLetter} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip labelFormatter={shortDay} unit="%" />} />
                  <Area type="monotone" dataKey="rate" name="Taken" stroke={chart.primary} strokeWidth={2.5} fill="url(#adh)" connectNulls dot={{ r: 3, fill: chart.primary }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </Col>

        <Col md={6} lg={4}>
          <Panel title="Running low" action={<Link to="/medicines" className="dz-link">Medicines</Link>}>
            {lowStock.length === 0 ? (
              <EmptyState icon="bi-box-seam" title="Stock looks good" text="Medicines near their refill reminder show up here." />
            ) : (
              <ul className="dz-list">
                {lowStock.map((m) => (
                  <li key={m._id}>
                    <span className="dz-dot dz-dot-lg" style={{ background: m.color }} />
                    <div className="flex-grow-1">
                      <strong>{m.name}</strong> <span className="text-body-secondary small">{m.dosage}</span>
                      <div className="small text-body-secondary">{m.daysLeft != null ? `About ${m.daysLeft} day${m.daysLeft === 1 ? '' : 's'} left` : ''}</div>
                    </div>
                    <span className={`dz-chip ${m.stock === 0 ? 'dz-chip-coral' : 'dz-chip-amber'}`}>{m.stock} left</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </Col>

        <Col md={6} lg={4}>
          <Panel title="Latest readings" action={<Link to="/health" className="dz-link">Health log</Link>}>
            {latestVitals.length === 0 ? (
              <EmptyState icon="bi-heart-pulse" title="No readings yet" text="Log your blood pressure, sugar or weight to track trends." />
            ) : (
              <div className="dz-vitals">
                {latestVitals.map((v) => {
                  const meta = HEALTH_TYPES[v.type];
                  return (
                    <div key={v._id} className="dz-vital" style={{ '--c': meta.color }}>
                      <i className={`bi ${meta.icon}`} />
                      <div>
                        <strong>{fmtReading(v)} <small>{meta.unit}</small></strong>
                        <span>{meta.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>
        </Col>

        <Col lg={4}>
          <Panel title="Medicine types">
            {medicinesByForm.length === 0 ? (
              <EmptyState icon="bi-pie-chart" title="No medicines yet" action={<Link to="/medicines" className="btn btn-primary btn-sm">Add a medicine</Link>} />
            ) : (
              <div className="d-flex align-items-center gap-3">
                <div style={{ width: 150, height: 150 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={medicinesByForm} dataKey="value" nameKey="name" innerRadius={42} outerRadius={70} paddingAngle={3} stroke="none">
                        {medicinesByForm.map((_, i) => <Cell key={i} fill={MED_COLORS[i % MED_COLORS.length]} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="dz-legend">
                  {medicinesByForm.map((f, i) => (
                    <li key={f.name}><span className="dz-dot" style={{ background: MED_COLORS[i % MED_COLORS.length] }} />{f.name}<strong>{f.value}</strong></li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>
        </Col>
      </Row>
    </div>
  );
}
