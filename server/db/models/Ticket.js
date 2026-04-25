const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Ticket = sequelize.define('Ticket', {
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
  ticket_type: {
    type: DataTypes.ENUM('general', 'vip'),
    defaultValue: 'general',
  },
  price_paid: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  qr_code: {
    type: DataTypes.TEXT('long'),  // base64 data URL
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'used', 'cancelled'),
    defaultValue: 'active',
  },
  purchase_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'tickets',
});

module.exports = Ticket;
