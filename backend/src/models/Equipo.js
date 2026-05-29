const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Cliente = require('./Cliente');

const Equipo = sequelize.define('Equipo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  cliente_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'clientes', key: 'id' },
  },
  marca: {
    type: DataTypes.STRING(50),
    allowNull: false,
  },
  modelo: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  imei: {
    type: DataTypes.STRING(20),
    allowNull: true,
    unique: true,
  },
  color: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  descripcion_problema: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  observaciones_ingreso: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'equipos',
  timestamps: true,
});

Equipo.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });
Cliente.hasMany(Equipo, { foreignKey: 'cliente_id', as: 'equipos' });

module.exports = Equipo;
