import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const CATEGORY_EMOJIS = {
  conference: '🎤', concert: '🎵', workshop: '🔧', sports: '⚽',
  networking: '🤝', festival: '🎊', webinar: '💻', other: '🎪',
};

const CATEGORY_COLORS = {
  conference: 'badge-purple', concert: 'badge-pink', workshop: 'badge-cyan',
  sports: 'badge-green', networking: 'badge-yellow', festival: 'badge-pink',
  webinar: 'badge-purple', other: 'badge-cyan',
};

export default function EventCard({ event }) {
  const {
    id, title, date, time, location, category = 'other',
    is_free, price, capacity, ticket_count = 0, rsvp_count = 0,
    banner_url, status,
  } = event;

  const spotsLeft  = capacity - (ticket_count + rsvp_count);
  const soldOut    = spotsLeft <= 0;
  const formattedDate = date
    ? format(new Date(date + 'T00:00:00'), 'EEE, MMM d yyyy')
    : 'TBD';

  return (
    <Link to={`/events/${id}`} style={{ display: 'block' }}>
      <div className="event-card">
        {/* Banner */}
        <div className="event-card-image">
          {banner_url
            ? <img src={`http://localhost:5000${banner_url}`} alt={title} />
            : <span>{CATEGORY_EMOJIS[category] || '🎪'}</span>
          }
        </div>

        <div className="event-card-body">
          {/* Tags */}
          <div className="event-card-tags">
            <span className={`badge ${CATEGORY_COLORS[category] || 'badge-cyan'}`}>
              {category}
            </span>
            {status === 'cancelled' && <span className="badge badge-red">Cancelled</span>}
            {soldOut && status !== 'cancelled' && <span className="badge badge-red">Sold Out</span>}
          </div>

          {/* Title */}
          <div className="event-card-title">{title}</div>

          {/* Meta */}
          <div className="event-card-meta">
            <div className="event-card-meta-row">
              <span>📅</span><span>{formattedDate}{time ? `, ${time}` : ''}</span>
            </div>
            <div className="event-card-meta-row">
              <span>📍</span><span>{location}</span>
            </div>
            <div className="event-card-meta-row">
              <span>👥</span>
              <span>{soldOut ? 'Sold out' : `${spotsLeft} spot${spotsLeft !== 1 ? 's' : ''} left`}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="event-card-footer">
            <span className={`event-price${is_free ? ' free' : ''}`}>
              {is_free ? 'FREE' : `$${parseFloat(price).toFixed(2)}`}
            </span>
            <span className="btn btn-outline btn-sm" style={{ pointerEvents: 'none' }}>
              {soldOut ? 'View' : is_free ? 'RSVP' : 'Buy Ticket'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
