const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const CheckIn = sequelize.define('CheckIn', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  ticket_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
  },
  event_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  checked_in_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  checked_in_by: {
    type: DataTypes.UUID,
    allowNull: false,
  },
}, {
  tableName: 'check_ins',
});

module.exports = CheckIn;
