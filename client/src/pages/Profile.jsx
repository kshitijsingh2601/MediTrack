import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Row } from 'react-bootstrap';
import api, { errMsg } from '../api/client';
import PageHeader from '../components/PageHeader';
import Panel from '../components/Panel';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const BLOOD = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function Profile() {
  const { user, setUser } = useAuth();
  const notify = useToast();
  const [form, setForm] = useState({});
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      name: user?.name || '', age: user?.age ?? '', gender: user?.gender || '', bloodGroup: user?.bloodGroup || '',
      heightCm: user?.heightCm ?? '', conditions: user?.conditions || '', allergies: user?.allergies || '',
      emergencyName: user?.emergencyName || '', emergencyPhone: user?.emergencyPhone || '',
      doctorName: user?.doctorName || '', doctorPhone: user?.doctorPhone || '',
    });
  }, [user]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, age: form.age === '' ? undefined : Number(form.age), heightCm: form.heightCm === '' ? undefined : Number(form.heightCm) };
      const res = await api.put('/auth/me', payload);
      setUser(res.data);
      notify('Profile saved');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      notify('Password updated');
    } catch (err) {
      notify(errMsg(err), 'danger');
    }
  };

  return (
    <div className="dz-page">
      <PageHeader title="Profile" subtitle="Medical details to have on hand in an emergency or at the clinic." />
      {error && <Alert variant="danger">{error}</Alert>}
      <Form onSubmit={save}>
        <Row className="g-3">
          <Col lg={6}>
            <Panel title="About you">
              <Row className="g-3">
                <Col xs={12}><Form.Label>Full name</Form.Label><Form.Control value={form.name || ''} onChange={set('name')} required /></Col>
                <Col xs={6} md={3}><Form.Label>Age</Form.Label><Form.Control type="number" min="0" value={form.age ?? ''} onChange={set('age')} /></Col>
                <Col xs={6} md={3}><Form.Label>Height (cm)</Form.Label><Form.Control type="number" min="0" value={form.heightCm ?? ''} onChange={set('heightCm')} /></Col>
                <Col xs={6} md={3}>
                  <Form.Label>Sex</Form.Label>
                  <Form.Select value={form.gender || ''} onChange={set('gender')}>
                    <option value="">Not set</option><option>Female</option><option>Male</option><option>Other</option>
                  </Form.Select>
                </Col>
                <Col xs={6} md={3}>
                  <Form.Label>Blood group</Form.Label>
                  <Form.Select value={form.bloodGroup || ''} onChange={set('bloodGroup')}>
                    {BLOOD.map((b) => <option key={b} value={b}>{b || 'Not set'}</option>)}
                  </Form.Select>
                </Col>
                <Col xs={12}><Form.Label>Conditions</Form.Label><Form.Control as="textarea" rows={2} value={form.conditions || ''} onChange={set('conditions')} placeholder="e.g. Asthma, hypertension" /></Col>
                <Col xs={12}><Form.Label>Allergies</Form.Label><Form.Control as="textarea" rows={2} value={form.allergies || ''} onChange={set('allergies')} placeholder="e.g. Penicillin, peanuts" /></Col>
              </Row>
            </Panel>
          </Col>
          <Col lg={6}>
            <Panel title="Contacts">
              <Row className="g-3">
                <Col md={6}><Form.Label>Emergency contact</Form.Label><Form.Control value={form.emergencyName || ''} onChange={set('emergencyName')} /></Col>
                <Col md={6}><Form.Label>Their phone</Form.Label><Form.Control type="tel" value={form.emergencyPhone || ''} onChange={set('emergencyPhone')} /></Col>
                <Col md={6}><Form.Label>Doctor</Form.Label><Form.Control value={form.doctorName || ''} onChange={set('doctorName')} /></Col>
                <Col md={6}><Form.Label>Doctor’s phone</Form.Label><Form.Control type="tel" value={form.doctorPhone || ''} onChange={set('doctorPhone')} /></Col>
              </Row>
            </Panel>
            <div className="d-flex justify-content-end mt-3">
              <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</Button>
            </div>
          </Col>
        </Row>
      </Form>

      <Row className="g-3 mt-1">
        <Col lg={6}>
          <Panel title="Password">
            <Form onSubmit={changePassword}>
              <Row className="g-3">
                <Col md={6}><Form.Label>Current password</Form.Label><Form.Control type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></Col>
                <Col md={6}><Form.Label>New password</Form.Label><Form.Control type="password" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required minLength={6} /></Col>
                <Col xs={12}><Button type="submit" variant="outline-primary">Update password</Button></Col>
              </Row>
            </Form>
          </Panel>
        </Col>
      </Row>
    </div>
  );
}
