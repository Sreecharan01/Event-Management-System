import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { eventsAPI } from '../api';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';

const STATS = [
  { value: '10K+', label: 'Events Hosted' },
  { value: '250K+', label: 'Tickets Sold' },
  { value: '98%', label: 'Satisfaction' },
  { value: '120+', label: 'Cities' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    eventsAPI.getAll({ limit: 6, status: 'published' })
      .then(r => setFeatured(r.data.events || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="bg-gradient-animated" />

      {/* ── Hero ── */}
      <div className="container">
        <section className="hero fade-up">
          <div className="hero-eyebrow">
            ✨ The Future of Events
          </div>
          <h1 className="hero-title">
            Create, Discover &amp;<br />
            <span className="gradient-text">Experience Events</span>
          </h1>
          <p className="hero-subtitle">
            EventFlow is the all-in-one platform for creating unforgettable events,
            selling tickets, managing RSVPs, and seamless QR code check-in.
          </p>
          <div className="hero-actions">
            <Link to="/events" className="btn btn-primary btn-lg">
              🔍 Explore Events
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Create Your Event
            </Link>
          </div>
        </section>

        {/* ── Stats ── */}
        <div className="stats-grid" style={{ marginBottom: 80 }}>
          {STATS.map(s => (
            <div key={s.label} className="stat-card glass-card">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── Featured Events ── */}
        <section style={{ marginBottom: 80 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
            <h2 className="section-title">
              Featured <span className="gradient-text">Events</span>
            </h2>
            <Link to="/events" className="btn btn-outline btn-sm">View all →</Link>
          </div>

          {loading ? (
            <Loader />
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🎪</div>
              <h3>No events yet</h3>
              <p>Be the first to create an event!</p>
              <Link to="/register" className="btn btn-primary" style={{ marginTop: 8 }}>Get started</Link>
            </div>
          ) : (
            <div className="events-grid">
              {featured.map(e => <EventCard key={e.id} event={e} />)}
            </div>
          )}
        </section>

        {/* ── Features ── */}
        <section style={{ marginBottom: 80 }}>
          <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 48 }}>
            Everything you need to<br />
            <span className="gradient-text">run a great event</span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
            {[
              { icon: '🎪', title: 'Event Creation', desc: 'Publish beautiful event pages in minutes with custom banners, capacity, and pricing.' },
              { icon: '🎟', title: 'Ticket Sales', desc: 'Sell paid or free tickets with automatic QR code generation for each attendee.' },
              { icon: '✋', title: 'RSVP System', desc: 'One-click RSVP for free events with automatic waitlist management.' },
              { icon: '📷', title: 'QR Check-In', desc: 'Camera-based QR scanner validates tickets in real-time at the door.' },
            ].map(f => (
              <div key={f.title} className="glass-card" style={{ padding: 28 }}>
                <div style={{ fontSize: '2.4rem', marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section style={{
          textAlign: 'center', padding: '64px 32px', marginBottom: 80,
          background: 'var(--gradient-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
        }}>
          <h2 className="section-title" style={{ marginBottom: 16 }}>
            Ready to host your <span className="gradient-text">next event?</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>
            Join thousands of organizers who trust EventFlow.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            🚀 Start for free
          </Link>
        </section>
      </div>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)', padding: '32px 24px',
        textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem',
      }}>
        © 2026 EventFlow — Built with ❤️
      </footer>
    </div>
  );
}
