const sequelize = require('../database');
const User     = require('./User');
const Event    = require('./Event');
const Ticket   = require('./Ticket');
const Rsvp     = require('./Rsvp');
const CheckIn  = require('./CheckIn');

// ── Associations ─────────────────────────────────────────

// User ↔ Event (organizer)
User.hasMany(Event,  { foreignKey: 'organizer_id', as: 'OrganizedEvents' });
Event.belongsTo(User, { foreignKey: 'organizer_id', as: 'Organizer' });

// User ↔ Ticket
User.hasMany(Ticket,   { foreignKey: 'user_id', as: 'Tickets' });
Ticket.belongsTo(User, { foreignKey: 'user_id', as: 'User' });

// Event ↔ Ticket
Event.hasMany(Ticket,   { foreignKey: 'event_id', as: 'Tickets' });
Ticket.belongsTo(Event, { foreignKey: 'event_id', as: 'Event' });

// User ↔ Rsvp
User.hasMany(Rsvp,   { foreignKey: 'user_id', as: 'Rsvps' });
Rsvp.belongsTo(User, { foreignKey: 'user_id', as: 'User' });

// Event ↔ Rsvp
Event.hasMany(Rsvp,   { foreignKey: 'event_id', as: 'Rsvps' });
Rsvp.belongsTo(Event, { foreignKey: 'event_id', as: 'Event' });

// Ticket ↔ CheckIn
Ticket.hasOne(CheckIn,   { foreignKey: 'ticket_id', as: 'CheckIn' });
CheckIn.belongsTo(Ticket, { foreignKey: 'ticket_id', as: 'Ticket' });

// Event ↔ CheckIn
Event.hasMany(CheckIn,   { foreignKey: 'event_id', as: 'CheckIns' });
CheckIn.belongsTo(Event, { foreignKey: 'event_id', as: 'Event' });

// User (staff) ↔ CheckIn
User.hasMany(CheckIn,    { foreignKey: 'checked_in_by', as: 'CheckInsPerformed' });
CheckIn.belongsTo(User,  { foreignKey: 'checked_in_by', as: 'Staff' });

module.exports = { sequelize, User, Event, Ticket, Rsvp, CheckIn };
