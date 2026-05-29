const { Repuesto } = require('../models/Repuesto');
const { Op } = require('sequelize');

// GET /api/repuestos
const listarRepuestos = async (req, res) => {
  try {
    const { buscar } = req.query;
    const where = {};

    if (buscar) {
      where[Op.or] = [
        { nombre: { [Op.iLike]: `%${buscar}%` } },
        { marca_compatible: { [Op.iLike]: `%${buscar}%` } },
      ];
    }

    const repuestos = await Repuesto.findAll({ where, order: [['nombre', 'ASC']] });
    return res.json({ ok: true, datos: repuestos });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener repuestos' });
  }
};

// GET /api/repuestos/:id
const obtenerRepuesto = async (req, res) => {
  try {
    const repuesto = await Repuesto.findByPk(req.params.id);
    if (!repuesto) return res.status(404).json({ ok: false, mensaje: 'Repuesto no encontrado' });
    return res.json({ ok: true, datos: repuesto });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener repuesto' });
  }
};

// POST /api/repuestos
const crearRepuesto = async (req, res) => {
  try {
    const { nombre, descripcion, precio_unitario, stock, marca_compatible } = req.body;

    if (!nombre || precio_unitario === undefined) {
      return res.status(400).json({ ok: false, mensaje: 'Nombre y precio son requeridos' });
    }

    const repuesto = await Repuesto.create({ nombre, descripcion, precio_unitario, stock, marca_compatible });
    return res.status(201).json({ ok: true, datos: repuesto });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al crear repuesto' });
  }
};

// PUT /api/repuestos/:id
const actualizarRepuesto = async (req, res) => {
  try {
    const repuesto = await Repuesto.findByPk(req.params.id);
    if (!repuesto) return res.status(404).json({ ok: false, mensaje: 'Repuesto no encontrado' });

    await repuesto.update(req.body);
    return res.json({ ok: true, datos: repuesto });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar repuesto' });
  }
};

// DELETE /api/repuestos/:id
const eliminarRepuesto = async (req, res) => {
  try {
    const repuesto = await Repuesto.findByPk(req.params.id);
    if (!repuesto) return res.status(404).json({ ok: false, mensaje: 'Repuesto no encontrado' });

    await repuesto.destroy();
    return res.json({ ok: true, mensaje: 'Repuesto eliminado' });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al eliminar repuesto' });
  }
};

module.exports = { listarRepuestos, obtenerRepuesto, crearRepuesto, actualizarRepuesto, eliminarRepuesto };
