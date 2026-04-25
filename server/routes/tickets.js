const router = require('express').Router();
const { Ticket, Event, User, CheckIn } = require('../db/models');
const { authenticate, requireRole } = require('../middleware/auth');
const { generateQRCode } = require('../utils/qrGenerator');
const { generatePDFTicket } = require('../utils/pdfTicket');

// ── GET /api/tickets/my  ─────────────────────────────────
router.get('/my', authenticate, async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { user_id: req.user.id },
      include: [
        { model: Event, as: 'Event' },
        { model: CheckIn, as: 'CheckIn' },
      ],
      order: [['purchase_date', 'DESC']],
    });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/tickets/purchase  ──────────────────────────
router.post('/purchase', authenticate, async (req, res) => {
  try {
    const { event_id, ticket_type = 'general' } = req.body;
    if (!event_id) return res.status(400).json({ error: 'event_id is required' });

    const event = await Event.findByPk(event_id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (event.status !== 'published')
      return res.status(400).json({ error: 'Event is not available' });

    // Check capacity
    const sold = await Ticket.count({
      where: { event_id, status: ['active', 'used'] },
    });
    if (sold >= event.capacity)
      return res.status(400).json({ error: 'Event is sold out' });

    // Prevent duplicate ticket
    const existing = await Ticket.findOne({
      where: { event_id, user_id: req.user.id, status: ['active', 'used'] },
    });
    if (existing) return res.status(409).json({ error: 'You already have a ticket for this event' });

    // Calculate price
    const price_paid = event.is_free ? 0 : parseFloat(event.price);

    // Create ticket first to get the ID for QR
    const ticket = await Ticket.create({
      event_id,
      user_id: req.user.id,
      ticket_type,
      price_paid,
      status: 'active',
    });

    // Generate QR code encoding the ticket ID
    const qr_code = await generateQRCode(ticket.id);
    ticket.qr_code = qr_code;
    await ticket.save();

    res.status(201).json({
      ticket,
      message: 'Ticket purchased successfully!',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/tickets/:id  ─────────────────────────────────
router.get('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id, {
      include: [
        { model: Event, as: 'Event' },
        { model: User,  as: 'User', attributes: ['id', 'name', 'email'] },
        { model: CheckIn, as: 'CheckIn' },
      ],
    });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (ticket.user_id !== req.user.id && req.user.role === 'attendee')
      return res.status(403).json({ error: 'Access denied' });

    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/tickets/:id/pdf  ─────────────────────────────
router.get('/:id/pdf', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id, {
      include: [{ model: Event, as: 'Event' }],
    });
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (ticket.user_id !== req.user.id && req.user.role === 'attendee')
      return res.status(403).json({ error: 'Access denied' });

    const user = await User.findByPk(req.user.id);
    await generatePDFTicket(ticket, user, res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/tickets/:id  (cancel) ─────────────────────
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (ticket.user_id !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });
    if (ticket.status === 'used')
      return res.status(400).json({ error: 'Cannot cancel a used ticket' });

    ticket.status = 'cancelled';
    await ticket.save();
    res.json({ message: 'Ticket cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
