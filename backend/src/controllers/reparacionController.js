const { Op } = require('sequelize');
const Reparacion = require('../models/Reparacion');
const Equipo = require('../models/Equipo');
const Cliente = require('../models/Cliente');
const Usuario = require('../models/Usuario');
const { Repuesto } = require('../models/Repuesto');

const includeCompleto = [
  {
    model: Equipo,
    as: 'equipo',
    include: [
      {
        model: Cliente,
        as: 'cliente',
        include: [{ model: Usuario, as: 'usuario', attributes: ['nombre', 'apellido', 'email', 'telefono'] }],
      },
    ],
  },
  { model: Usuario, as: 'tecnico', attributes: ['id', 'nombre', 'apellido'] },
  { model: Repuesto, as: 'repuestos', through: { attributes: ['cantidad', 'precio_usado'] } },
];

// GET /api/reparaciones
const listarReparaciones = async (req, res) => {
  try {
    const { estado, tecnico_id, codigo } = req.query;
    const where = {};

    if (estado) where.estado = estado;
    if (tecnico_id) where.tecnico_id = tecnico_id;
    if (codigo) where.codigo = { [Op.like]: `%${codigo}%` };

    // Si es cliente, solo ve sus propias reparaciones
    if (req.usuario.rol === 'cliente') {
      const cliente = await Cliente.findOne({ where: { usuario_id: req.usuario.id } });
      if (!cliente) return res.json({ ok: true, datos: [] });

      const equipos = await Equipo.findAll({ where: { cliente_id: cliente.id }, attributes: ['id'] });
      where.equipo_id = { [Op.in]: equipos.map(e => e.id) };
    }

    // Si es técnico, solo ve sus asignadas
    if (req.usuario.rol === 'tecnico') {
      where.tecnico_id = req.usuario.id;
    }

    const reparaciones = await Reparacion.findAll({
      where,
      include: includeCompleto,
      order: [['createdAt', 'DESC']],
    });

    return res.json({ ok: true, datos: reparaciones });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener reparaciones', error: error.message });
  }
};

// GET /api/reparaciones/:id
const obtenerReparacion = async (req, res) => {
  try {
    const reparacion = await Reparacion.findByPk(req.params.id, { include: includeCompleto });

    if (!reparacion) {
      return res.status(404).json({ ok: false, mensaje: 'Reparación no encontrada' });
    }

    return res.json({ ok: true, datos: reparacion });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener reparación' });
  }
};

// GET /api/reparaciones/buscar/:codigo (público - para consulta de clientes)
const buscarPorCodigo = async (req, res) => {
  try {
    const reparacion = await Reparacion.findOne({
      where: { codigo: req.params.codigo },
      include: [
        {
          model: Equipo,
          as: 'equipo',
          attributes: ['marca', 'modelo', 'color'],
        },
        { model: Usuario, as: 'tecnico', attributes: ['nombre', 'apellido'] },
      ],
      attributes: ['codigo', 'estado', 'diagnostico', 'fecha_ingreso', 'fecha_entrega_estimada', 'costo_total'],
    });

    if (!reparacion) {
      return res.status(404).json({ ok: false, mensaje: 'No se encontró ninguna reparación con ese código' });
    }

    return res.json({ ok: true, datos: reparacion });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al buscar reparación' });
  }
};

// POST /api/reparaciones
const crearReparacion = async (req, res) => {
  const {
    equipo_id, tecnico_id, diagnostico, estado, solucion,
    costo_repuestos, costo_mano_obra, fecha_entrega_estimada, notas_internas,
  } = req.body;

  if (!equipo_id) {
    return res.status(400).json({ ok: false, mensaje: 'El equipo es requerido' });
  }

  try {
    const equipoExiste = await Equipo.findByPk(equipo_id);
    if (!equipoExiste) {
      return res.status(400).json({ ok: false, mensaje: `No existe ningún equipo con ID ${equipo_id}` });
    }

    const count = await Reparacion.count();
    const year = new Date().getFullYear();
    const codigo = `REP-${year}-${String(count + 1).padStart(5, '0')}`;

    const reparacion = await Reparacion.create({
      codigo,
      equipo_id,
      tecnico_id: tecnico_id ? Number(tecnico_id) : null,
      diagnostico: diagnostico || null,
      estado: estado || 'recibido',
      solucion: solucion || null,
      costo_repuestos: parseFloat(costo_repuestos) || 0,
      costo_mano_obra: parseFloat(costo_mano_obra) || 0,
      fecha_entrega_estimada: fecha_entrega_estimada || null,
      notas_internas: notas_internas || null,
    });

    try {
      const reparacionCompleta = await Reparacion.findByPk(reparacion.id, { include: includeCompleto });
      return res.status(201).json({ ok: true, datos: reparacionCompleta });
    } catch (fetchError) {
      console.error('Error al cargar reparación completa:', fetchError.message);
      return res.status(201).json({ ok: true, datos: reparacion });
    }
  } catch (error) {
    console.error('Error en crearReparacion:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error al crear reparación', error: error.message });
  }
};

// PUT /api/reparaciones/:id
const actualizarReparacion = async (req, res) => {
  try {
    const reparacion = await Reparacion.findByPk(req.params.id);

    if (!reparacion) {
      return res.status(404).json({ ok: false, mensaje: 'Reparación no encontrada' });
    }

    // Los técnicos solo pueden actualizar sus propias reparaciones
    if (req.usuario.rol === 'tecnico' && reparacion.tecnico_id !== req.usuario.id) {
      return res.status(403).json({ ok: false, mensaje: 'No tienes permisos para actualizar esta reparación' });
    }

    const {
      tecnico_id, estado, diagnostico, solucion,
      costo_repuestos, costo_mano_obra, fecha_entrega_estimada,
      fecha_entrega_real, notas_internas,
    } = req.body;

    const actualizar = {};
    if (tecnico_id !== undefined) actualizar.tecnico_id = tecnico_id || null;
    if (estado !== undefined) actualizar.estado = estado;
    if (diagnostico !== undefined) actualizar.diagnostico = diagnostico || null;
    if (solucion !== undefined) actualizar.solucion = solucion || null;
    if (costo_repuestos !== undefined) actualizar.costo_repuestos = parseFloat(costo_repuestos) || 0;
    if (costo_mano_obra !== undefined) actualizar.costo_mano_obra = parseFloat(costo_mano_obra) || 0;
    if (fecha_entrega_estimada !== undefined) actualizar.fecha_entrega_estimada = fecha_entrega_estimada || null;
    if (fecha_entrega_real !== undefined) actualizar.fecha_entrega_real = fecha_entrega_real || null;
    if (notas_internas !== undefined) actualizar.notas_internas = notas_internas || null;

    await reparacion.update(actualizar);

    const actualizado = await Reparacion.findByPk(reparacion.id, { include: includeCompleto });

    return res.json({ ok: true, datos: actualizado });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar reparación', error: error.message });
  }
};

// DELETE /api/reparaciones/:id
const eliminarReparacion = async (req, res) => {
  try {
    const reparacion = await Reparacion.findByPk(req.params.id);

    if (!reparacion) {
      return res.status(404).json({ ok: false, mensaje: 'Reparación no encontrada' });
    }

    await reparacion.destroy();

    return res.json({ ok: true, mensaje: 'Reparación eliminada' });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al eliminar reparación' });
  }
};

// POST /api/reparaciones/solicitar  (solo clientes)
const solicitarReparacion = async (req, res) => {
  const { marca, modelo, imei, color, descripcion_problema, observaciones_ingreso, tecnico_id } = req.body;

  if (!marca || !modelo || !descripcion_problema) {
    return res.status(400).json({ ok: false, mensaje: 'Marca, modelo y descripción del problema son requeridos' });
  }

  try {
    // Buscar o crear el registro Cliente vinculado al usuario
    const [cliente] = await Cliente.findOrCreate({
      where: { usuario_id: req.usuario.id },
      defaults: { usuario_id: req.usuario.id },
    });

    // Crear el equipo
    const equipo = await Equipo.create({
      cliente_id: cliente.id,
      marca: marca.trim(),
      modelo: modelo.trim(),
      imei: imei?.trim() || null,
      color: color?.trim() || null,
      descripcion_problema: descripcion_problema.trim(),
      observaciones_ingreso: observaciones_ingreso?.trim() || null,
    });

    // Generar código de reparación
    const count = await Reparacion.count();
    const year = new Date().getFullYear();
    const codigo = `REP-${year}-${String(count + 1).padStart(5, '0')}`;

    // Crear la reparación
    const reparacion = await Reparacion.create({
      codigo,
      equipo_id: equipo.id,
      tecnico_id: tecnico_id ? Number(tecnico_id) : null,
      estado: 'recibido',
    });

    try {
      const reparacionCompleta = await Reparacion.findByPk(reparacion.id, { include: includeCompleto });
      return res.status(201).json({ ok: true, datos: reparacionCompleta });
    } catch {
      return res.status(201).json({ ok: true, datos: reparacion });
    }
  } catch (error) {
    console.error('Error en solicitarReparacion:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error al registrar la solicitud', error: error.message });
  }
};

module.exports = {
  listarReparaciones,
  obtenerReparacion,
  buscarPorCodigo,
  crearReparacion,
  actualizarReparacion,
  eliminarReparacion,
  solicitarReparacion,
};
