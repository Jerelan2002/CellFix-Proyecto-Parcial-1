const { Op } = require('sequelize');
const Equipo = require('../models/Equipo');
const Cliente = require('../models/Cliente');
const Usuario = require('../models/Usuario');

const listarEquipos = async (req, res) => {
  try {
    const { busqueda } = req.query;
    const where = {};

    if (busqueda) {
      where[Op.or] = [
        { marca: { [Op.like]: `%${busqueda}%` } },
        { modelo: { [Op.like]: `%${busqueda}%` } },
        { imei: { [Op.like]: `%${busqueda}%` } },
      ];
    }

    const equipos = await Equipo.findAll({
      where,
      include: [
        {
          model: Cliente,
          as: 'cliente',
          include: [{ model: Usuario, as: 'usuario', attributes: ['nombre', 'apellido', 'email'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: 50,
    });

    return res.json({ ok: true, datos: equipos });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener equipos', error: error.message });
  }
};

module.exports = { listarEquipos };
