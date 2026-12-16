import { useMemo, useState } from 'react';
import { Alert, Button, ButtonGroup, Col, Row, Table } from 'react-bootstrap';
import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../api/client';
import useApi from '../components/useApi';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import EmptyState from '../components/EmptyState';
import ReadingFormModal from '../components/ReadingFormModal';
import ChartTooltip from '../components/ChartTooltip';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import { HEALTH_TYPES, fmtReading } from '../utils/constants';

// Typical healthy ranges, shown as a shaded band on the chart
const RANGES = { bloodPressure: [80, 120], heartRate: [60, 100], bloodSugar: [70, 140], sleep: [7, 9], water: [8, 12] };

export default function Health() {
  const [type, setType] = useState('bloodPressure');
  const [days, setDays] = useState(30);
  const [adding, setAdding] = useState(false);
  const { data, setData, loading, error } = useApi('/health', { type, days });
  const notify = useToast();
  const { chart } = useTheme();
  const meta = HEALTH_TYPES[type];
  const logs = data || [];

  const series = useMemo(() => logs.map((l) => ({
    t: new Date(l.recordedAt).getTime(),
    value: l.value,
    value2: l.value2,
  })), [logs]);

  const stats = useMemo(() => {
    if (!logs.length) return null;
    const vals = logs.map((l) => l.value);
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const avg2 = type === 'bloodPressure' ? logs.reduce((a, l) => a + (l.value2 || 0), 0) / logs.length : null;
    const round = (n) => (meta.step < 1 ? n.toFixed(1) : Math.round(n));
    const first = logs[0].value;
    const last = logs[logs.length - 1].value;
    return {
      latest: fmtReading(logs[logs.length - 1]),
      avg: avg2 != null ? `${round(avg)}/${round(avg2)}` : round(avg),
      min: round(Math.min(...vals)),
      max: round(Math.max(...vals)),
      change: round(last - first),
    };
  }, [logs, type, meta.step]);

  const save = async (form) => {
    try {
      const res = await api.post('/health', form);
      if (res.data.type === type) setData((d) => [...d, res.data].sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt)));
      else setType(res.data.type);
      notify(`${HEALTH_TYPES[res.data.type].label} reading saved`);
      setAdding(false);
    } catch (err) {
      throw new Error(errMsg(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/health/${id}`);
      setData((d) => d.filter((l) => l._id !== id));
      notify('Reading deleted');
    } catch (err) {
      notify(errMsg(err), 'danger');
    }
  };

  const fmtDate = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const range = RANGES[type];

  return (
    <div className="dz-page">
      <PageHeader title="Health log" subtitle="Track readings over time and spot patterns early.">
        <Button onClick={() => setAdding(true)}><i className="bi bi-plus-lg me-1" /> Log reading</Button>
      </PageHeader>

      <div className="dz-typetabs" role="tablist">
        {Object.entries(HEALTH_TYPES).map(([k, v]) => (
          <button key={k} type="button" role="tab" aria-selected={type === k} className={type === k ? 'is-on' : ''} style={{ '--c': v.color }} onClick={() => setType(k)}>
            <i className={`bi ${v.icon}`} /> {v.label}
          </button>
        ))}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Loader /> : (
        <Row className="g-3">
          <Col xl={8}>
            <Panel
              title={meta.label}
              subtitle={`${meta.unit}${range ? `, shaded band is the typical range` : ''}`}
              action={
                <ButtonGroup size="sm">
                  {[7, 30, 90].map((d) => <Button key={d} variant={days === d ? 'primary' : 'outline-secondary'} onClick={() => setDays(d)}>{d}d</Button>)}
                </ButtonGroup>
              }
            >
              {logs.length === 0 ? (
                <EmptyState icon={meta.icon} title={`No ${meta.label.toLowerCase()} readings in this period`} action={<Button onClick={() => setAdding(true)}>Log reading</Button>} />
              ) : (
                <div style={{ height: 300 }}>
                  <ResponsiveContainer>
                    <LineChart data={series} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid stroke={chart.grid} vertical={false} />
                      {range && <ReferenceArea y1={range[0]} y2={range[1]} fill={meta.color} fillOpacity={0.07} stroke="none" />}
                      <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={fmtDate} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} minTickGap={24} />
                      <YAxis domain={['auto', 'auto']} tick={{ fill: chart.tick, fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip labelFormatter={(t) => new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} />} />
                      <Line type="monotone" dataKey="value" name={type === 'bloodPressure' ? 'Systolic' : meta.label} stroke={meta.color} strokeWidth={2.5} dot={series.length < 40} activeDot={{ r: 5 }} />
                      {type === 'bloodPressure' && <Line type="monotone" dataKey="value2" name="Diastolic" stroke={chart.blue} strokeWidth={2.5} dot={series.length < 40} activeDot={{ r: 5 }} />}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>
          </Col>
          <Col xl={4}>
            <Panel title="Summary" subtitle={`Last ${days} days`}>
              {stats ? (
                <div className="dz-summary">
                  <div><span>Latest</span><strong>{stats.latest}</strong></div>
                  <div><span>Average</span><strong>{stats.avg}</strong></div>
                  <div><span>Lowest</span><strong>{stats.min}</strong></div>
                  <div><span>Highest</span><strong>{stats.max}</strong></div>
                  <div><span>Change</span><strong className={Number(stats.change) > 0 ? 'is-up' : Number(stats.change) < 0 ? 'is-down' : ''}>{Number(stats.change) > 0 ? '+' : ''}{stats.change}</strong></div>
                  <div><span>Readings</span><strong>{logs.length}</strong></div>
                </div>
              ) : <p className="text-body-secondary mb-0">Log a reading to see your averages.</p>}
            </Panel>
          </Col>
          {logs.length > 0 && (
            <Col xs={12}>
              <Panel title="Readings" bodyClass="p-0">
                <div className="table-responsive dz-table-wrap">
                  <Table hover className="dz-table mb-0">
                    <thead><tr><th>Date</th><th>Value</th><th className="d-none d-sm-table-cell">Note</th><th aria-label="Actions" /></tr></thead>
                    <tbody>
                      {[...logs].reverse().slice(0, 50).map((l) => (
                        <tr key={l._id}>
                          <td>{new Date(l.recordedAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</td>
                          <td><strong>{fmtReading(l)}</strong> <span className="text-body-secondary small">{meta.unit}</span></td>
                          <td className="d-none d-sm-table-cell text-body-secondary">{l.note}</td>
                          <td className="text-end">
                            <button type="button" className="dz-icon-btn dz-icon-btn-sm" onClick={() => remove(l._id)} aria-label="Delete reading"><i className="bi bi-trash" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </Panel>
            </Col>
          )}
        </Row>
      )}

      <ReadingFormModal show={adding} type={type} onHide={() => setAdding(false)} onSave={save} />
    </div>
  );
}
