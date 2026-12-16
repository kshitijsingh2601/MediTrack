import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';
import { HEALTH_TYPES } from '../utils/constants';

const localDateTime = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export default function ReadingFormModal({ show, type, onHide, onSave }) {
  const [form, setForm] = useState({ type, value: '', value2: '', note: '', recordedAt: localDateTime() });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (show) {
      setForm({ type, value: '', value2: '', note: '', recordedAt: localDateTime() });
      setError('');
    }
  }, [show, type]);

  const meta = HEALTH_TYPES[form.type];
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.value === '') return setError('Enter a value.');
    if (form.type === 'bloodPressure' && form.value2 === '') return setError('Enter the diastolic value too.');
    setSaving(true);
    try {
      await onSave({ ...form, recordedAt: new Date(form.recordedAt).toISOString() });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered>
      <Form onSubmit={submit}>
        <Modal.Header closeButton>
          <Modal.Title as="h5">Log a reading</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger" className="py-2">{error}</Alert>}
          <Row className="g-3">
            <Col xs={12}>
              <Form.Label>Type</Form.Label>
              <Form.Select value={form.type} onChange={set('type')}>
                {Object.entries(HEALTH_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </Form.Select>
            </Col>
            {form.type === 'bloodPressure' ? (
              <>
                <Col xs={6}>
                  <Form.Label>Systolic</Form.Label>
                  <Form.Control type="number" value={form.value} onChange={set('value')} placeholder="120" autoFocus />
                </Col>
                <Col xs={6}>
                  <Form.Label>Diastolic</Form.Label>
                  <Form.Control type="number" value={form.value2} onChange={set('value2')} placeholder="80" />
                </Col>
              </>
            ) : (
              <Col xs={12}>
                <Form.Label>Value ({meta.unit})</Form.Label>
                <Form.Control type="number" step={meta.step} value={form.value} onChange={set('value')} autoFocus />
              </Col>
            )}
            <Col xs={12}>
              <Form.Label>When</Form.Label>
              <Form.Control type="datetime-local" value={form.recordedAt} onChange={set('recordedAt')} />
            </Col>
            <Col xs={12}>
              <Form.Label>Note</Form.Label>
              <Form.Control value={form.note} onChange={set('note')} placeholder="e.g. Fasting, after workout" />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="link" className="text-body-secondary" onClick={onHide}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save reading'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
