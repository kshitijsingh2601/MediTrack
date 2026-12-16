import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row } from 'react-bootstrap';
import DayPicker from './DayPicker';
import { FOOD_OPTIONS, MED_COLORS, MED_FORMS } from '../utils/constants';
import { todayKey } from '../utils/date';

const blank = () => ({
  name: '', dosage: '', form: 'Tablet', times: ['08:00'], days: [0, 1, 2, 3, 4, 5, 6],
  startDate: todayKey(), endDate: '', withFood: 'Any time', instructions: '', prescribedBy: '',
  stock: 30, refillThreshold: 5, color: MED_COLORS[0], active: true,
});

export default function MedicineFormModal({ show, medicine, onHide, onSave }) {
  const [form, setForm] = useState(blank());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (show) {
      setForm(medicine ? { ...blank(), ...medicine } : blank());
      setError('');
    }
  }, [show, medicine]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const setTime = (i, v) => setForm((f) => ({ ...f, times: f.times.map((t, j) => (j === i ? v : t)) }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Enter the medicine name.');
    if (!form.times.filter(Boolean).length) return setError('Add at least one dose time.');
    if (!form.days.length) return setError('Pick at least one day.');
    if (form.endDate && form.endDate < form.startDate) return setError('End date must be after the start date.');
    setSaving(true);
    setError('');
    try {
      await onSave({ ...form, stock: Number(form.stock) || 0, refillThreshold: Number(form.refillThreshold) || 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered scrollable fullscreen="sm-down">
      <Form onSubmit={submit} className="d-flex flex-column h-100 overflow-hidden">
        <Modal.Header closeButton>
          <Modal.Title as="h5">{medicine ? `Edit ${medicine.name}` : 'Add medicine'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger" className="py-2">{error}</Alert>}
          <Row className="g-3">
            <Col md={6}>
              <Form.Label>Name</Form.Label>
              <Form.Control value={form.name} onChange={set('name')} placeholder="e.g. Metformin" autoFocus />
            </Col>
            <Col xs={6} md={3}>
              <Form.Label>Dose</Form.Label>
              <Form.Control value={form.dosage} onChange={set('dosage')} placeholder="500 mg" />
            </Col>
            <Col xs={6} md={3}>
              <Form.Label>Form</Form.Label>
              <Form.Select value={form.form} onChange={set('form')}>
                {MED_FORMS.map((f) => <option key={f}>{f}</option>)}
              </Form.Select>
            </Col>

            <Col xs={12}>
              <Form.Label>Dose times</Form.Label>
              <div className="dz-times">
                {form.times.map((t, i) => (
                  <div key={i} className="dz-time-input">
                    <Form.Control type="time" value={t} onChange={(e) => setTime(i, e.target.value)} aria-label={`Dose time ${i + 1}`} />
                    {form.times.length > 1 && (
                      <button type="button" aria-label="Remove time" onClick={() => setForm((f) => ({ ...f, times: f.times.filter((_, j) => j !== i) }))}>
                        <i className="bi bi-x" />
                      </button>
                    )}
                  </div>
                ))}
                {form.times.length < 6 && (
                  <Button variant="outline-primary" size="sm" onClick={() => setForm((f) => ({ ...f, times: [...f.times, '12:00'] }))}>
                    <i className="bi bi-plus" /> Add time
                  </Button>
                )}
              </div>
            </Col>

            <Col md={6}>
              <Form.Label>Days</Form.Label>
              <DayPicker value={form.days} onChange={(days) => setForm((f) => ({ ...f, days }))} />
            </Col>
            <Col md={6}>
              <Form.Label>Take it</Form.Label>
              <Form.Select value={form.withFood} onChange={set('withFood')}>
                {FOOD_OPTIONS.map((f) => <option key={f}>{f}</option>)}
              </Form.Select>
            </Col>

            <Col xs={6}>
              <Form.Label>Start date</Form.Label>
              <Form.Control type="date" value={form.startDate} onChange={set('startDate')} />
            </Col>
            <Col xs={6}>
              <Form.Label>End date <span className="text-body-secondary fw-normal">(optional)</span></Form.Label>
              <Form.Control type="date" value={form.endDate || ''} onChange={set('endDate')} />
            </Col>

            <Col xs={6} md={3}>
              <Form.Label>In stock</Form.Label>
              <Form.Control type="number" min="0" value={form.stock} onChange={set('stock')} />
            </Col>
            <Col xs={6} md={3}>
              <Form.Label>Remind at</Form.Label>
              <Form.Control type="number" min="0" value={form.refillThreshold} onChange={set('refillThreshold')} />
              <Form.Text>doses left</Form.Text>
            </Col>
            <Col md={6}>
              <Form.Label>Prescribed by</Form.Label>
              <Form.Control value={form.prescribedBy} onChange={set('prescribedBy')} placeholder="Doctor’s name" />
            </Col>

            <Col xs={12}>
              <Form.Label>Instructions</Form.Label>
              <Form.Control as="textarea" rows={2} value={form.instructions} onChange={set('instructions')} placeholder="e.g. Shake well, avoid alcohol" />
            </Col>

            <Col md={8}>
              <Form.Label>Colour</Form.Label>
              <div className="dz-swatches" role="radiogroup" aria-label="Colour">
                {MED_COLORS.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={form.color === c} aria-label={c}
                    className={form.color === c ? 'is-on' : ''} style={{ background: c }}
                    onClick={() => setForm((f) => ({ ...f, color: c }))} />
                ))}
              </div>
            </Col>
            <Col md={4} className="d-flex align-items-end">
              <Form.Check type="switch" id="med-active" label="Active" checked={form.active} onChange={set('active')} />
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="link" className="text-body-secondary" onClick={onHide}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : medicine ? 'Save changes' : 'Add medicine'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
