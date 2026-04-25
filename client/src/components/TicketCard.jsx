import { useState } from 'react';
import { format } from 'date-fns';
import { ticketsAPI } from '../api';
import { useToast } from '../context/ToastContext';

export default function TicketCard({ ticket, onCancel }) {
  const { id, status, ticket_type, price_paid, purchase_date, Event: event, CheckIn: checkIn } = ticket;
  const toast = useToast();
  const [qrExpanded, setQrExpanded] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const statusColors = {
    active:    'badge-green',
    used:      'badge-purple',
    cancelled: 'badge-red',
  };

  const handleDownloadPDF = () => {
    const url = ticketsAPI.pdfUrl(id);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ticket-${id.slice(0, 8)}.pdf`);
    // Need auth token in header — open in new tab instead
    window.open(url + `?token=${localStorage.getItem('token')}`, '_blank');
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this ticket?')) return;
    setCancelling(true);
    try {
      await ticketsAPI.cancel(id);
      toast.success('Ticket cancelled', 'Your ticket has been cancelled.');
      onCancel?.(id);
    } catch (err) {
      toast.error('Error', err.response?.data?.error || 'Could not cancel ticket');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="ticket-card">
      {/* Top section */}
      <div className="ticket-card-top">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {ticket_type} ticket
            </div>
            <div className="ticket-event-name">{event?.title}</div>
          </div>
          <span className={`badge ${statusColors[status]}`}>{status}</span>
        </div>

        {checkIn && (
          <div style={{ fontSize: '0.78rem', color: 'var(--green-400)', background: 'rgba(74,222,128,0.1)', padding: '6px 12px', borderRadius: 8 }}>
            ✅ Checked in {format(new Date(checkIn.checked_in_at), 'MMM d, h:mm a')}
          </div>
        )}
      </div>

      {/* Perforation */}
      <div className="ticket-card-perforations">
        <div className="ticket-card-perforations-line" />
      </div>

      {/* Body */}
      <div className="ticket-card-body">
        {/* QR Code */}
        {ticket.qr_code && status !== 'cancelled' && (
          <div
            className="ticket-qr"
            title="Click to enlarge"
            onClick={() => setQrExpanded(true)}
          >
            <img src={ticket.qr_code} alt="QR Code" />
          </div>
        )}

        {/* Details */}
        <div className="ticket-details">
          <div className="ticket-meta">
            {event?.date && (
              <span>📅 {format(new Date(event.date + 'T00:00:00'), 'EEE, MMM d yyyy')}</span>
            )}
            {event?.time && <span>⏰ {event.time}</span>}
            {event?.location && <span>📍 {event.location}</span>}
            <span>💳 {price_paid === 0 || price_paid === '0.00' ? 'FREE' : `$${price_paid}`}</span>
            {purchase_date && (
              <span style={{ marginTop: 4, color: 'var(--text-muted)' }}>
                Purchased {format(new Date(purchase_date), 'MMM d, yyyy')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer actions */}
      {status === 'active' && (
        <div className="ticket-card-footer">
          <button className="btn btn-outline btn-sm" onClick={handleDownloadPDF}>
            📄 Download PDF
          </button>
          <button
            className="btn btn-danger btn-sm"
            onClick={handleCancel}
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling…' : 'Cancel'}
          </button>
        </div>
      )}

      {/* QR Expand Modal */}
      {qrExpanded && (
        <div className="modal-overlay" onClick={() => setQrExpanded(false)}>
          <div className="modal" style={{ maxWidth: 360, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Your Ticket QR</div>
              <button className="modal-close" onClick={() => setQrExpanded(false)}>✕</button>
            </div>
            <img src={ticket.qr_code} alt="QR Code" style={{ width: '100%', borderRadius: 12 }} />
            <div style={{ marginTop: 16, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Present this QR code at the entrance
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
