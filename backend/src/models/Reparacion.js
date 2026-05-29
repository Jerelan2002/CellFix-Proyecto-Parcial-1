const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Equipo = require('./Equipo');
const Usuario = require('./Usuario');

const Reparacion = sequelize.define('Reparacion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  codigo: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  equipo_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'equipos', key: 'id' },
  },
  tecnico_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'usuarios', key: 'id' },
  },
  estado: {
    type: DataTypes.ENUM(
      'recibido',
      'en_diagnostico',
      'esperando_repuesto',
      'en_reparacion',
      'reparado',
      'entregado',
      'no_reparable'
    ),
    defaultValue: 'recibido',
  },
  diagnostico: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  solucion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  costo_repuestos: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  costo_mano_obra: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  costo_total: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  fecha_ingreso: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  fecha_entrega_estimada: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  fecha_entrega_real: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  notas_internas: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'reparaciones',
  timestamps: true,
  hooks: {
    beforeSave: (reparacion) => {
      reparacion.costo_total =
        parseFloat(reparacion.costo_repuestos || 0) +
        parseFloat(reparacion.costo_mano_obra || 0);
    },
    beforeUpdate: (reparacion) => {
      reparacion.costo_total =
        parseFloat(reparacion.costo_repuestos || 0) +
        parseFloat(reparacion.costo_mano_obra || 0);
    },
  },
});

Reparacion.belongsTo(Equipo, { foreignKey: 'equipo_id', as: 'equipo' });
Equipo.hasMany(Reparacion, { foreignKey: 'equipo_id', as: 'reparaciones' });

Reparacion.belongsTo(Usuario, { foreignKey: 'tecnico_id', as: 'tecnico' });
Usuario.hasMany(Reparacion, { foreignKey: 'tecnico_id', as: 'reparaciones' });

module.exports = Reparacion;
