import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const NAV = [
  { to: '/', label: 'Dashboard', icon: 'bi-grid-1x2' },
  { to: '/schedule', label: 'Today’s doses', icon: 'bi-calendar2-check' },
  { to: '/medicines', label: 'Medicines', icon: 'bi-capsule-pill' },
  { to: '/routines', label: 'Routines', icon: 'bi-arrow-repeat' },
  { to: '/health', label: 'Health log', icon: 'bi-heart-pulse' },
  { to: '/reports', label: 'Reports', icon: 'bi-bar-chart-line' },
  { to: '/profile', label: 'Profile', icon: 'bi-person-vcard' },
];

export function Brand() {
  return (
    <div className="dz-brand">
      <span className="dz-brand-mark" aria-hidden="true"><span /></span>
      <span className="dz-brand-name">MediTrack</span>
    </div>
  );
}

export default function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const initials = (user?.name || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="dz-sidebar-inner">
      <Brand />
      <nav className="dz-nav" aria-label="Main">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={onNavigate} className="dz-nav-link">
            <i className={`bi ${item.icon}`} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="dz-sidebar-foot">
        <div className="dz-user">
          <span className="dz-avatar">{initials}</span>
          <div className="dz-user-text">
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
        </div>
        <button type="button" className="dz-nav-link dz-logout" onClick={logout}>
          <i className="bi bi-box-arrow-left" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
