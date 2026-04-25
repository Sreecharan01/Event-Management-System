const router = require('express').Router();
const { Rsvp, Event } = require('../db/models');
const { authenticate } = require('../middleware/auth');

// ── POST /api/rsvp  ──────────────────────────────────────
router.post('/', authenticate, async (req, res) => {
  try {
    const { event_id } = req.body;
    if (!event_id) return res.status(400).json({ error: 'event_id is required' });

    const event = await Event.findByPk(event_id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (!event.is_free)
      return res.status(400).json({ error: 'This event requires a ticket purchase' });
    if (event.status !== 'published')
      return res.status(400).json({ error: 'Event is not available' });

    // Check existing RSVP
    const existing = await Rsvp.findOne({ where: { event_id, user_id: req.user.id } });
    if (existing && existing.status !== 'cancelled') {
      return res.status(409).json({ error: 'Already RSVP\'d for this event', rsvp: existing });
    }

    // Check capacity
    const confirmed = await Rsvp.count({ where: { event_id, status: 'confirmed' } });
    const status = confirmed < event.capacity ? 'confirmed' : 'waitlisted';

    let rsvp;
    if (existing) {
      existing.status = status;
      rsvp = await existing.save();
    } else {
      rsvp = await Rsvp.create({ event_id, user_id: req.user.id, status });
    }

    res.status(201).json({
      rsvp,
      message: status === 'confirmed'
        ? 'RSVP confirmed! See you there 🎉'
        : 'Added to waitlist. We\'ll notify you if a spot opens.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/rsvp/my  ────────────────────────────────────
router.get('/my', authenticate, async (req, res) => {
  try {
    const rsvps = await Rsvp.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Event, as: 'Event' }],
      order: [['created_at', 'DESC']],
    });
    res.json(rsvps);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/rsvp/:id  (cancel) ───────────────────────
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const rsvp = await Rsvp.findByPk(req.params.id);
    if (!rsvp) return res.status(404).json({ error: 'RSVP not found' });
    if (rsvp.user_id !== req.user.id)
      return res.status(403).json({ error: 'Access denied' });

    rsvp.status = 'cancelled';
    await rsvp.save();

    // Promote from waitlist
    const next = await Rsvp.findOne({
      where: { event_id: rsvp.event_id, status: 'waitlisted' },
      order: [['created_at', 'ASC']],
    });
    if (next) { next.status = 'confirmed'; await next.save(); }

    res.json({ message: 'RSVP cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
