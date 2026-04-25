const PDFDocument = require('pdfkit');
const { generateQRBuffer } = require('./qrGenerator');

/**
 * Generate a PDF ticket and pipe it to a writable stream / response
 * @param {object} ticket - Ticket record from DB (with Event association)
 * @param {object} user   - User who owns the ticket
 * @param {object} res    - Express response object (writable stream)
 */
const generatePDFTicket = async (ticket, user, res) => {
  const event = ticket.Event;
  const doc = new PDFDocument({ size: 'A5', margin: 40 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="ticket-${ticket.id.slice(0, 8)}.pdf"`
  );
  doc.pipe(res);

  // ── Background ──────────────────────────────────────────
  doc.rect(0, 0, doc.page.width, doc.page.height).fill('#0f172a');

  // ── Header band ─────────────────────────────────────────
  doc.rect(0, 0, doc.page.width, 100).fill('#6d28d9');

  // Title
  doc.fillColor('#ffffff')
     .fontSize(22)
     .font('Helvetica-Bold')
     .text('🎟 EVENT TICKET', 40, 30, { align: 'center' });

  // Event name
  doc.fillColor('#e2e8f0')
     .fontSize(16)
     .font('Helvetica-Bold')
     .text(event.title, 40, 115, { align: 'center' });

  // Divider
  doc.moveTo(40, 150).lineTo(doc.page.width - 40, 150).strokeColor('#6d28d9').lineWidth(1).stroke();

  // Details
  const detailY = 165;
  const labelColor  = '#94a3b8';
  const valueColor  = '#f1f5f9';

  const addRow = (label, value, y) => {
    doc.fillColor(labelColor).fontSize(9).font('Helvetica').text(label.toUpperCase(), 40, y);
    doc.fillColor(valueColor).fontSize(11).font('Helvetica-Bold').text(value, 40, y + 12);
  };

  addRow('Attendee', user.name, detailY);
  addRow('Email', user.email, detailY + 45);
  addRow('Date', new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), detailY + 90);
  addRow('Time', event.time || 'TBD', detailY + 135);
  addRow('Venue', event.location, detailY + 180);
  addRow('Ticket Type', ticket.ticket_type.toUpperCase(), detailY + 225);
  addRow('Price Paid', ticket.price_paid === 0 ? 'FREE' : `$${ticket.price_paid}`, detailY + 270);
  addRow('Ticket ID', ticket.id, detailY + 315);

  // QR Code
  const qrBuffer = await generateQRBuffer(ticket.id);
  const qrX = doc.page.width - 160;
  const qrY = detailY;

  doc.rect(qrX - 10, qrY - 10, 140, 140).fill('#ffffff').stroke();
  doc.image(qrBuffer, qrX, qrY, { width: 120, height: 120 });

  doc.fillColor(labelColor)
     .fontSize(8)
     .font('Helvetica')
     .text('Scan at entry', qrX - 10, qrY + 128, { width: 140, align: 'center' });

  // Footer
  const footerY = doc.page.height - 50;
  doc.moveTo(40, footerY - 10).lineTo(doc.page.width - 40, footerY - 10)
     .strokeColor('#334155').lineWidth(0.5).stroke();
  doc.fillColor('#64748b').fontSize(8).font('Helvetica')
     .text('This ticket is non-transferable. Present QR code at the entrance.', 40, footerY, { align: 'center' });

  doc.end();
};

module.exports = { generatePDFTicket };
