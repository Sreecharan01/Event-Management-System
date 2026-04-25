const router = require('express').Router();
const { CheckIn, Ticket, Event } = require('../db/models');
const { authenticate, requireRole } = require('../middleware/auth');

// ── POST /api/checkin/scan  ───────────────────────────────
// Organizer / Admin scans a QR code (ticket ID) to check in attendee
router.post('/scan', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const { ticket_id } = req.body;
    if (!ticket_id) return res.status(400).json({ error: 'ticket_id is required' });

    const ticket = await Ticket.findByPk(ticket_id, {
      include: [{ model: Event, as: 'Event' }],
    });

    if (!ticket) return res.status(404).json({ error: 'Ticket not found — invalid QR code' });
    if (ticket.status === 'cancelled')
      return res.status(400).json({ error: 'This ticket has been cancelled' });
    if (ticket.status === 'used')
      return res.status(409).json({ error: 'Ticket already checked in', ticket });

    // Verify the organizer scans for their own event (unless admin)
    if (req.user.role === 'organizer' && ticket.Event.organizer_id !== req.user.id) {
      return res.status(403).json({ error: 'This ticket is for a different event' });
    }

    // Mark ticket as used + create check-in record
    ticket.status = 'used';
    await ticket.save();

    const checkIn = await CheckIn.create({
      ticket_id: ticket.id,
      event_id: ticket.event_id,
      checked_in_at: new Date(),
      checked_in_by: req.user.id,
    });

    res.json({
      success: true,
      message: '✅ Check-in successful!',
      checkIn,
      ticket,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/checkin/event/:event_id  ─────────────────────
// Get all check-ins for an event (organizer)
router.get('/event/:event_id', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.event_id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (req.user.role === 'organizer' && event.organizer_id !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });

    const checkIns = await CheckIn.findAll({
      where: { event_id: req.params.event_id },
      include: [
        {
          model: Ticket, as: 'Ticket',
          include: [{ model: require('../db/models').User, as: 'User', attributes: ['id', 'name', 'email'] }],
        },
      ],
      order: [['checked_in_at', 'DESC']],
    });

    res.json({ checkIns, total: checkIns.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
