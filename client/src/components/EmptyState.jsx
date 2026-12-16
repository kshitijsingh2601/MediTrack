export default function EmptyState({ icon = 'bi-inbox', title, text, action }) {
  return (
    <div className="dz-empty">
      <i className={`bi ${icon}`} />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
