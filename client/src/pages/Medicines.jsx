import { useMemo, useState } from 'react';
import { Alert, Button, ButtonGroup, Col, Dropdown, Form, InputGroup, Modal, Row } from 'react-bootstrap';
import api, { errMsg } from '../api/client';
import useApi from '../components/useApi';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import ConfirmModal from '../components/ConfirmModal';
import MedicineFormModal from '../components/MedicineFormModal';
import { useToast } from '../context/ToastContext';
import { FORM_ICONS } from '../utils/constants';
import { daysLabel, fmtDay, fmtTime } from '../utils/date';

export default function Medicines() {
  const { data, setData, loading, error } = useApi('/medicines');
  const notify = useToast();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('active');
  const [editing, setEditing] = useState(null); // null | 'new' | medicine
  const [deleting, setDeleting] = useState(null);
  const [refilling, setRefilling] = useState(null);
  const [refillQty, setRefillQty] = useState(30);
  const [busy, setBusy] = useState(false);

  const meds = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data || [])
      .filter((m) => (filter === 'all' ? true : filter === 'active' ? m.active : !m.active))
      .filter((m) => !q || m.name.toLowerCase().includes(q) || (m.prescribedBy || '').toLowerCase().includes(q));
  }, [data, query, filter]);

  const save = async (form) => {
    try {
      if (editing === 'new') {
        const res = await api.post('/medicines', form);
        setData((d) => [...d, res.data]);
        notify(`${res.data.name} added to your schedule`);
      } else {
        const res = await api.put(`/medicines/${editing._id}`, form);
        setData((d) => d.map((m) => (m._id === res.data._id ? res.data : m)));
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
      await api.delete(`/medicines/${deleting._id}`);
      setData((d) => d.filter((m) => m._id !== deleting._id));
      notify(`${deleting.name} deleted`);
      setDeleting(null);
    } catch (err) {
      notify(errMsg(err), 'danger');
    } finally {
      setBusy(false);
    }
  };

  const refill = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.post(`/medicines/${refilling._id}/refill`, { quantity: Number(refillQty) });
      setData((d) => d.map((m) => (m._id === res.data._id ? res.data : m)));
      notify(`Added ${refillQty} to ${res.data.name}`);
      setRefilling(null);
    } catch (err) {
      notify(errMsg(err), 'danger');
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (m) => {
    try {
      const res = await api.put(`/medicines/${m._id}`, { active: !m.active });
      setData((d) => d.map((x) => (x._id === res.data._id ? res.data : x)));
      notify(res.data.active ? `${m.name} resumed` : `${m.name} paused`);
    } catch (err) {
      notify(errMsg(err), 'danger');
    }
  };

  return (
    <div className="dz-page">
      <PageHeader title="Medicines" subtitle="Everything you take, with dose times and stock.">
        <Button onClick={() => setEditing('new')}><i className="bi bi-plus-lg me-1" /> Add medicine</Button>
      </PageHeader>

      <div className="dz-toolbar">
        <InputGroup className="dz-search">
          <InputGroup.Text><i className="bi bi-search" /></InputGroup.Text>
          <Form.Control placeholder="Search by name or doctor" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search medicines" />
        </InputGroup>
        <ButtonGroup size="sm">
          {[['active', 'Active'], ['paused', 'Paused'], ['all', 'All']].map(([k, label]) => (
            <Button key={k} variant={filter === k ? 'primary' : 'outline-secondary'} onClick={() => setFilter(k)}>{label}</Button>
          ))}
        </ButtonGroup>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? <Loader /> : meds.length === 0 ? (
        <EmptyState
          icon="bi-capsule"
          title={data?.length ? 'No medicines match' : 'Add your first medicine'}
          text={data?.length ? 'Try another search or filter.' : 'Enter the name, dose and times. MediTrack turns it into a daily schedule.'}
          action={!data?.length && <Button onClick={() => setEditing('new')}>Add medicine</Button>}
        />
      ) : (
        <Row className="g-3">
          {meds.map((m) => {
            const low = m.stock <= m.refillThreshold;
            return (
              <Col key={m._id} md={6} xxl={4}>
                <article className={`dz-med ${m.active ? '' : 'is-paused'}`} style={{ '--pill': m.color }}>
                  <header>
                    <span className="dz-med-icon"><i className={`bi ${FORM_ICONS[m.form]}`} /></span>
                    <div className="flex-grow-1 min-w-0">
                      <h3>{m.name}</h3>
                      <p>{[m.dosage, m.form, m.withFood !== 'Any time' ? m.withFood : null].filter(Boolean).join(', ')}</p>
                    </div>
                    <Dropdown align="end">
                      <Dropdown.Toggle as="button" className="dz-icon-btn dz-no-caret" aria-label={`Actions for ${m.name}`}>
                        <i className="bi bi-three-dots-vertical" />
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setEditing(m)}><i className="bi bi-pencil me-2" />Edit</Dropdown.Item>
                        <Dropdown.Item onClick={() => { setRefilling(m); setRefillQty(30); }}><i className="bi bi-box-seam me-2" />Add stock</Dropdown.Item>
                        <Dropdown.Item onClick={() => toggleActive(m)}><i className={`bi ${m.active ? 'bi-pause-circle' : 'bi-play-circle'} me-2`} />{m.active ? 'Pause' : 'Resume'}</Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item className="text-danger" onClick={() => setDeleting(m)}><i className="bi bi-trash me-2" />Delete</Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </header>
                  <div className="dz-med-times">
                    {m.times.map((t) => <span key={t}>{fmtTime(t)}</span>)}
                  </div>
                  <dl>
                    <div><dt>Repeats</dt><dd>{daysLabel(m.days)}</dd></div>
                    <div><dt>Course</dt><dd>{m.endDate ? `Until ${fmtDay(m.endDate)}` : 'Ongoing'}</dd></div>
                    <div>
                      <dt>Stock</dt>
                      <dd className={low ? 'text-danger fw-semibold' : ''}>
                        {m.stock} left{low && <i className="bi bi-exclamation-circle ms-1" title="Running low" />}
                      </dd>
                    </div>
                  </dl>
                  {m.instructions && <p className="dz-med-note"><i className="bi bi-info-circle" /> {m.instructions}</p>}
                  {!m.active && <span className="dz-chip dz-paused-chip">Paused</span>}
                </article>
              </Col>
            );
          })}
        </Row>
      )}

      <MedicineFormModal show={!!editing} medicine={editing === 'new' ? null : editing} onHide={() => setEditing(null)} onSave={save} />

      <ConfirmModal
        show={!!deleting}
        title={`Delete ${deleting?.name}?`}
        body="This removes the medicine and its dose history. To stop it but keep the history, pause it instead."
        onHide={() => setDeleting(null)}
        onConfirm={remove}
        busy={busy}
      />

      <Modal show={!!refilling} onHide={() => setRefilling(null)} centered size="sm">
        <Form onSubmit={refill}>
          <Modal.Header closeButton><Modal.Title as="h5">Add stock</Modal.Title></Modal.Header>
          <Modal.Body>
            <p className="text-body-secondary small">{refilling?.name} has {refilling?.stock} left.</p>
            <Form.Label>Quantity to add</Form.Label>
            <Form.Control type="number" min="1" value={refillQty} onChange={(e) => setRefillQty(e.target.value)} autoFocus />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="link" className="text-body-secondary" onClick={() => setRefilling(null)}>Cancel</Button>
            <Button type="submit" disabled={busy}>Add stock</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}
