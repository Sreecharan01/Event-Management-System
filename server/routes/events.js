const router = require('express').Router();
const multer = require('multer');
const path   = require('path');
const { Op } = require('sequelize');
const { Event, User, Ticket, Rsvp } = require('../db/models');
const { authenticate, requireRole } = require('../middleware/auth');

// Multer config for banner uploads
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (_req, file, cb) =>
    cb(null, `event-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    cb(null, allowed.test(file.mimetype));
  },
});

// ── GET /api/events  (public, with optional filters) ─────
router.get('/', async (req, res) => {
  try {
    const {
      search, category, status = 'published',
      page = 1, limit = 12,
    } = req.query;

    const where = { status };
    if (category) where.category = category;
    if (search) {
      where[Op.or] = [
        { title:    { [Op.like]: `%${search}%` } },
        { location: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows: events, count } = await Event.findAndCountAll({
      where,
      include: [{ model: User, as: 'Organizer', attributes: ['id', 'name', 'email'] }],
      order: [['date', 'ASC']],
      limit: parseInt(limit),
      offset,
    });

    // Attach ticket_count & rsvp_count
    const enriched = await Promise.all(events.map(async (e) => {
      const [ticket_count, rsvp_count] = await Promise.all([
        Ticket.count({ where: { event_id: e.id, status: { [Op.ne]: 'cancelled' } } }),
        Rsvp.count({ where: { event_id: e.id, status: 'confirmed' } }),
      ]);
      return { ...e.toJSON(), ticket_count, rsvp_count };
    }));

    res.json({ events: enriched, total: count, page: parseInt(page), pages: Math.ceil(count / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/events/my  (organizer's own events) ─────────
router.get('/my', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const events = await Event.findAll({
      where: { organizer_id: req.user.id },
      order: [['created_at', 'DESC']],
    });
    const enriched = await Promise.all(events.map(async (e) => {
      const [ticket_count, rsvp_count, checkin_count] = await Promise.all([
        Ticket.count({ where: { event_id: e.id, status: { [Op.ne]: 'cancelled' } } }),
        Rsvp.count({ where: { event_id: e.id, status: 'confirmed' } }),
        (await e.getCheckIns()).length,
      ]);
      return { ...e.toJSON(), ticket_count, rsvp_count, checkin_count };
    }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/events/:id  (public) ─────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, {
      include: [{ model: User, as: 'Organizer', attributes: ['id', 'name', 'email'] }],
    });
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const [ticket_count, rsvp_count] = await Promise.all([
      Ticket.count({ where: { event_id: event.id, status: { [Op.ne]: 'cancelled' } } }),
      Rsvp.count({ where: { event_id: event.id, status: 'confirmed' } }),
    ]);

    res.json({ ...event.toJSON(), ticket_count, rsvp_count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/events  (organizer/admin) ───────────────────
router.post('/', authenticate, requireRole('organizer', 'admin'), upload.single('banner'), async (req, res) => {
  try {
    const { title, description, date, time, location, capacity, price, is_free, category, status } = req.body;
    if (!title || !date || !location)
      return res.status(400).json({ error: 'Title, date and location are required' });

    const banner_url = req.file
      ? `/uploads/${req.file.filename}`
      : null;

    const event = await Event.create({
      title, description, date, time, location, capacity: capacity || 100,
      price: is_free === 'true' || is_free === true ? 0 : price || 0,
      is_free: is_free === 'true' || is_free === true,
      organizer_id: req.user.id,
      category: category || 'other',
      status: status || 'published',
      banner_url,
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PUT /api/events/:id  (organizer/admin) ────────────────
router.put('/:id', authenticate, requireRole('organizer', 'admin'), upload.single('banner'), async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (req.user.role !== 'admin' && event.organizer_id !== req.user.id)
      return res.status(403).json({ error: 'Not your event' });

    const fields = ['title', 'description', 'date', 'time', 'location', 'capacity', 'price', 'is_free', 'category', 'status'];
    fields.forEach(f => { if (req.body[f] !== undefined) event[f] = req.body[f]; });
    if (req.file) event.banner_url = `/uploads/${req.file.filename}`;

    await event.save();
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DELETE /api/events/:id  (organizer/admin) ─────────────
router.delete('/:id', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });
    if (req.user.role !== 'admin' && event.organizer_id !== req.user.id)
      return res.status(403).json({ error: 'Not your event' });

    event.status = 'cancelled';
    await event.save();
    res.json({ message: 'Event cancelled' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
