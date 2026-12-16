import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';
import DayPicker from './DayPicker';
import { ROUTINE_CATEGORIES } from '../utils/constants';

const blank = { title: '', category: 'Exercise', time: '', days: [0, 1, 2, 3, 4, 5, 6], notes: '', active: true };

export default function RoutineFormModal({ show, routine, onHide, onSave }) {
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (show) {
      setForm(routine ? { ...blank, ...routine } : blank);
      setError('');
    }
  }, [show, routine]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Give the routine a name.');
    if (!form.days.length) return setError('Pick at least one day.');
    setSaving(true);
    try {
      await onSave({ title: form.title, category: form.category, time: form.time, days: form.days, notes: form.notes, active: form.active });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered fullscreen="sm-down">
      <Form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title as="h5">{routine ? 'Edit routine' : 'Add routine'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger" className="py-2">{error}</Alert>}
          <Row className="g-3">
            <Col xs={12}>
              <Form.Label>Name</Form.Label>
              <Form.Control value={form.title} onChange={set('title')} placeholder="e.g. Evening walk" autoFocus />
            </Col>
            <Col xs={12}>
              <Form.Label>Category</Form.Label>
              <div className="dz-cats">
                {Object.entries(ROUTINE_CATEGORIES).map(([name, c]) => (
                  <button key={name} type="button" className={form.category === name ? 'is-on' : ''} style={{ '--cat': c.color }}
                    onClick={() => setForm((f) => ({ ...f, category: name }))} aria-pressed={form.category === name}>
                    <i className={`bi ${c.icon}`} /> {name}
                  </button>
                ))}
              </div>
            </Col>
            <Col xs={5}>
              <Form.Label>Time <span className="text-body-secondary fw-normal">(optional)</span></Form.Label>
              <Form.Control type="time" value={form.time} onChange={set('time')} />
            </Col>
            <Col xs={7}>
              <Form.Label>Days</Form.Label>
              <DayPicker value={form.days} onChange={(days) => setForm((f) => ({ ...f, days }))} />
            </Col>
            <Col xs={12}>
              <Form.Label>Notes</Form.Label>
              <Form.Control as="textarea" rows={2} value={form.notes} onChange={set('notes')} />
            </Col>
            <Col xs={12}>
              <Form.Check type="switch" id="routine-active" label="Active" checked={form.active} onChange={set('active')} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="link" className="text-body-secondary" onClick={onHide}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : routine ? 'Save changes' : 'Add routine'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
