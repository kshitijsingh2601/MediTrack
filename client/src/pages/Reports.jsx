import { useState } from 'react';
import { Alert, Button, ButtonGroup, Col, ProgressBar, Row } from 'react-bootstrap';
import { Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useApi from '../components/useApi';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import StatCard from '../components/StatCard';
import ChartTooltip from '../components/ChartTooltip';
import EmptyState from '../components/EmptyState';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { fmtDay, shortDay, todayKey } from '../utils/date';

export default function Reports() {
  const [days, setDays] = useState(30);
  const { data, loading, error } = useApi('/reports', { days, date: todayKey() });
  const { chart } = useTheme();
  const { user } = useAuth();

  const status = data ? [
    { name: 'Taken', value: data.totals.taken, fill: chart.primary },
    { name: 'Skipped', value: data.totals.skipped, fill: chart.amber },
    { name: 'Missed', value: data.totals.missed, fill: chart.coral },
  ].filter((s) => s.value > 0) : [];

  return (
    <div className="dz-page">
      <PageHeader title="Reports" subtitle="How well you’ve stuck to your plan. Print it for your next appointment.">
        <ButtonGroup size="sm" className="d-print-none">
          {[7, 30, 90].map((d) => <Button key={d} variant={days === d ? 'primary' : 'outline-secondary'} onClick={() => setDays(d)}>{d} days</Button>)}
        </ButtonGroup>
        <Button variant="outline-primary" size="sm" className="d-print-none" onClick={() => window.print()}><i className="bi bi-printer me-1" /> Print</Button>
      </PageHeader>

      <div className="d-none d-print-block mb-3">
        <strong>{user?.name}</strong>, report for the last {days} days, generated {fmtDay(todayKey(), { day: 'numeric', month: 'long', year: 'numeric' })}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {loading || !data ? <Loader /> : data.totals.expected === 0 ? (
        <EmptyState icon="bi-bar-chart" title="Not enough history yet" text="Reports fill in as you mark doses taken or skipped." />
      ) : (
        <>
          <Row className="g-3 mb-3">
            <Col xs={6} lg={3}><StatCard icon="bi-bullseye" label="Adherence" value={data.totals.adherence == null ? '–' : `${data.totals.adherence}%`} hint={`${data.totals.taken} of ${data.totals.expected - data.totals.pending} doses`} /></Col>
            <Col xs={6} lg={3}><StatCard icon="bi-x-circle" tone="coral" label="Missed doses" value={data.totals.missed} /></Col>
            <Col xs={6} lg={3}><StatCard icon="bi-trophy" tone="amber" label="Perfect days in a row" value={data.highlights.perfectStreak} /></Col>
            <Col xs={6} lg={3}><StatCard icon="bi-star" tone="violet" label="Best day" value={data.highlights.bestDay ? `${data.highlights.bestDay.rate}%` : '–'} hint={data.highlights.bestDay ? fmtDay(data.highlights.bestDay.date) : null} /></Col>
          </Row>

          <Row className="g-3">
            <Col xs={12}>
              <Panel title="Daily adherence" subtitle="Bars show doses taken; the line shows the percentage">
                <div style={{ height: 300 }}>
                  <ResponsiveContainer>
                    <ComposedChart data={data.daily} margin={{ top: 10, right: 0, left: -12, bottom: 0 }}>
                      <CartesianGrid stroke={chart.grid} vertical={false} />
                      <XAxis dataKey="date" tickFormatter={shortDay} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={20} />
                      <YAxis yAxisId="n" allowDecimals={false} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="p" orientation="right" domain={[0, 100]} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} unit="%" />
                      <Tooltip cursor={{ fill: chart.grid, opacity: 0.4 }} content={<ChartTooltip labelFormatter={(k) => fmtDay(k)} />} />
                      <Bar yAxisId="n" dataKey="taken" name="Taken" stackId="a" fill={chart.primary} />
                      <Bar yAxisId="n" dataKey="skipped" name="Skipped" stackId="a" fill={chart.amber} />
                      <Bar yAxisId="n" dataKey="missed" name="Missed" stackId="a" fill={chart.coral} radius={[4, 4, 0, 0]} />
                      <Line yAxisId="p" type="monotone" dataKey="rate" name="Adherence" unit="%" stroke={chart.blue} strokeWidth={2} dot={false} connectNulls />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </Col>

            <Col lg={6}>
              <Panel title="By medicine">
                <div style={{ height: Math.max(180, data.perMedicine.length * 46) }}>
                  <ResponsiveContainer>
                    <BarChart data={data.perMedicine} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
                      <CartesianGrid stroke={chart.grid} horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="name" width={100} tick={{ fill: chart.text, fontSize: 13 }} axisLine={false} tickLine={false} />
                      <Tooltip cursor={{ fill: chart.grid, opacity: 0.4 }} content={<ChartTooltip unit="%" />} />
                      <Bar dataKey="rate" name="Taken" radius={[0, 6, 6, 0]} barSize={18}>
                        {data.perMedicine.map((m) => <Cell key={m.name} fill={m.color} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </Col>

            <Col md={6} lg={3}>
              <Panel title="Dose outcomes">
                <div style={{ height: 180 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={status} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2} stroke="none">
                        {status.map((s) => <Cell key={s.name} fill={s.fill} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="dz-legend">
                  {status.map((s) => <li key={s.name}><span className="dz-dot" style={{ background: s.fill }} />{s.name}<strong>{s.value}</strong></li>)}
                </ul>
              </Panel>
            </Col>

            <Col md={6} lg={3}>
              <Panel title="Time of day" subtitle="Where doses slip">
                <div className="dz-tod">
                  {data.timeOfDay.filter((t) => t.expected).map((t) => (
                    <div key={t.name}>
                      <div className="d-flex justify-content-between small mb-1"><span>{t.name}</span><strong>{t.rate}%</strong></div>
                      <ProgressBar now={t.rate} variant={t.rate >= 85 ? 'primary' : t.rate >= 65 ? 'warning' : 'danger'} />
                    </div>
                  ))}
                </div>
              </Panel>
            </Col>

            {data.routines.length > 0 && (
              <Col xs={12}>
                <Panel title="Routines" subtitle="Share of scheduled days completed">
                  <Row className="g-3">
                    {data.routines.map((r) => (
                      <Col key={r.name} sm={6} lg={4}>
                        <div className="d-flex justify-content-between small mb-1"><span>{r.name}</span><span className="text-body-secondary">{r.done}/{r.expected} days</span></div>
                        <ProgressBar now={r.rate} label={`${r.rate}%`} className="dz-progress-lg" />
                      </Col>
                    ))}
                  </Row>
                </Panel>
              </Col>
            )}
          </Row>
        </>
      )}
    </div>
  );
}
