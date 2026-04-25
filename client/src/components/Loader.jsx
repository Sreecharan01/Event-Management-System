export default function Loader({ message = 'Loading…' }) {
  return (
    <div className="loader-wrap">
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{message}</p>
      </div>
    </div>
  );
}
