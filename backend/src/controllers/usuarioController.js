const Usuario = require('../models/Usuario');

// GET /api/usuarios
const listarUsuarios = async (req, res) => {
  try {
    const { rol, activo } = req.query;
    const where = {};
    if (rol) where.rol = rol;
    if (activo !== undefined) where.activo = activo === 'true';

    const usuarios = await Usuario.findAll({
      where,
      attributes: { exclude: ['password', 'reset_token', 'reset_token_expiry'] },
      order: [['createdAt', 'DESC']],
    });

    return res.json({ ok: true, datos: usuarios });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener usuarios' });
  }
};

// GET /api/usuarios/:id
const obtenerUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id, {
      attributes: { exclude: ['password', 'reset_token', 'reset_token_expiry'] },
    });

    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    return res.json({ ok: true, datos: usuario });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener usuario' });
  }
};

// POST /api/usuarios
const crearUsuario = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono, rol } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Campos requeridos faltantes' });
    }

    const existe = await Usuario.findOne({ where: { email } });
    if (existe) {
      return res.status(409).json({ ok: false, mensaje: 'El email ya está en uso' });
    }

    const usuario = await Usuario.create({ nombre, apellido, email, password, telefono, rol });

    return res.status(201).json({
      ok: true,
      datos: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al crear usuario', error: error.message });
  }
};

// PUT /api/usuarios/:id
const actualizarUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);

    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    // Un cliente solo puede editar su propio perfil
    if (req.usuario.rol === 'cliente' && req.usuario.id !== usuario.id) {
      return res.status(403).json({ ok: false, mensaje: 'Sin permisos' });
    }

    const { nombre, apellido, telefono, activo, rol } = req.body;
    const actualizar = {};

    if (nombre) actualizar.nombre = nombre;
    if (apellido) actualizar.apellido = apellido;
    if (telefono) actualizar.telefono = telefono;
    if (req.usuario.rol === 'admin') {
      if (activo !== undefined) actualizar.activo = activo;
      if (rol) actualizar.rol = rol;
    }

    await usuario.update(actualizar);

    return res.json({ ok: true, mensaje: 'Usuario actualizado', datos: usuario });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar usuario' });
  }
};

// DELETE /api/usuarios/:id (soft delete)
const eliminarUsuario = async (req, res) => {
  try {
    const usuario = await Usuario.findByPk(req.params.id);

    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado' });
    }

    await usuario.update({ activo: false });

    return res.json({ ok: true, mensaje: 'Usuario desactivado correctamente' });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al eliminar usuario' });
  }
};

// GET /api/usuarios/tecnicos  (accesible para cualquier rol autenticado)
const listarTecnicos = async (req, res) => {
  try {
    const tecnicos = await Usuario.findAll({
      where: { rol: 'tecnico', activo: true },
      attributes: ['id', 'nombre', 'apellido'],
      order: [['nombre', 'ASC']],
    });
    return res.json({ ok: true, datos: tecnicos });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error al obtener técnicos' });
  }
};

module.exports = { listarUsuarios, obtenerUsuario, crearUsuario, actualizarUsuario, eliminarUsuario, listarTecnicos };
