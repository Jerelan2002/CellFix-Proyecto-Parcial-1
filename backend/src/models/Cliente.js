const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const Usuario = require('./Usuario');

const Cliente = sequelize.define('Cliente', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'usuarios', key: 'id' },
  },
  cedula: {
    type: DataTypes.STRING(20),
    allowNull: true,
    unique: true,
  },
  direccion: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'clientes',
  timestamps: true,
});

Cliente.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario' });
Usuario.hasOne(Cliente, { foreignKey: 'usuario_id', as: 'cliente' });

module.exports = Cliente;
