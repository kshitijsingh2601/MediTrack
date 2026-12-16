export default function Panel({ title, subtitle, action, children, className = '', bodyClass = '' }) {
  return (
    <section className={`dz-panel ${className}`}>
      {(title || action) && (
        <header className="dz-panel-head">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={`dz-panel-body ${bodyClass}`}>{children}</div>
    </section>
  );
}
