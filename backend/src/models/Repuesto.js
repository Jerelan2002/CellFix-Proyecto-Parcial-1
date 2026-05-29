const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Reparacion = require('./Reparacion');

const Repuesto = sequelize.define('Repuesto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  nombre: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  precio_unitario: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  marca_compatible: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
}, {
  tableName: 'repuestos',
  timestamps: true,
});

const ReparacionRepuesto = sequelize.define('ReparacionRepuesto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  reparacion_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'reparaciones', key: 'id' },
  },
  repuesto_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'repuestos', key: 'id' },
  },
  cantidad: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  precio_usado: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
}, {
  tableName: 'reparacion_repuestos',
  timestamps: false,
});

Reparacion.belongsToMany(Repuesto, {
  through: ReparacionRepuesto,
  foreignKey: 'reparacion_id',
  as: 'repuestos',
});
Repuesto.belongsToMany(Reparacion, {
  through: ReparacionRepuesto,
  foreignKey: 'repuesto_id',
  as: 'reparaciones',
});

module.exports = { Repuesto, ReparacionRepuesto };
