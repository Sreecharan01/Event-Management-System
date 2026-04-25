const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Rsvp = sequelize.define('Rsvp', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  event_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('confirmed', 'waitlisted', 'cancelled'),
    defaultValue: 'confirmed',
  },
}, {
  tableName: 'rsvps',
  indexes: [
    {
      unique: true,
      fields: ['event_id', 'user_id'],
    },
  ],
});

module.exports = Rsvp;
