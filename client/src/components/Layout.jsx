import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Offcanvas } from 'react-bootstrap';
import Sidebar, { Brand, NAV } from './Sidebar';
import { useTheme } from '../context/ThemeContext';

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const current = NAV.find((n) => (n.to === '/' ? pathname === '/' : pathname.startsWith(n.to)));

  return (
    <div className="dz-shell">
      <aside className="dz-sidebar d-none d-lg-flex">
        <Sidebar />
      </aside>

      <Offcanvas show={open} onHide={() => setOpen(false)} className="dz-offcanvas" aria-label="Navigation">
        <Offcanvas.Body className="p-0 d-flex">
          <Sidebar onNavigate={() => setOpen(false)} />
        </Offcanvas.Body>
      </Offcanvas>

      <div className="dz-main">
        <header className="dz-topbar">
          <button type="button" className="dz-icon-btn d-lg-none" onClick={() => setOpen(true)} aria-label="Open menu">
            <i className="bi bi-list" />
          </button>
          <div className="d-lg-none"><Brand /></div>
          <span className="dz-topbar-title d-none d-lg-inline">{current?.label}</span>
          <div className="ms-auto d-flex align-items-center gap-2">
            <span className="dz-today d-none d-sm-inline">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
            <button type="button" className="dz-icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              <i className={`bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon'}`} />
            </button>
          </div>
        </header>
        <main className="dz-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
