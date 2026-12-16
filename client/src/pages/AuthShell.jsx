import { Brand } from '../components/Sidebar';

const STRIP = ['#12877f', '#3b6fd8', '#e3a018', '#8a63d2', '#12877f', '#d6619a', '#3b6fd8', '#2f9e5b'];

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="dz-auth">
      <div className="dz-auth-art d-none d-lg-flex">
        <Brand />
        <div className="dz-auth-copy">
          <h2>Every dose, every habit, in one calm place.</h2>
          <p>MediTrack reminds you what to take, tracks what you did, and shows your doctor the full picture.</p>
        </div>
        <div className="dz-auth-strip" aria-hidden="true">
          {STRIP.map((c, i) => (
            <span key={i} className={i < 5 ? 'is-popped' : ''} style={{ '--pill': c }} />
          ))}
        </div>
      </div>
      <div className="dz-auth-form">
        <div className="dz-auth-card">
          <div className="d-lg-none mb-4"><Brand /></div>
          <h1>{title}</h1>
          <p className="text-body-secondary mb-4">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
