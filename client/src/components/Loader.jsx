import { Spinner } from 'react-bootstrap';

export default function Loader({ full = false, label = 'Loading' }) {
  return (
    <div className={`dz-loader ${full ? 'dz-loader-full' : ''}`} role="status">
      <Spinner animation="border" size={full ? undefined : 'sm'} />
      <span>{label}…</span>
    </div>
  );
}
