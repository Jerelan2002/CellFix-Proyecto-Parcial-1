const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Usuario = require('../models/Usuario');

const generarToken = (usuario) => {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Email y contraseña son requeridos' });
    }

    const usuario = await Usuario.findOne({ where: { email, activo: true } });

    if (!usuario) {
      return res.status(401).json({ ok: false, mensaje: 'Credenciales incorrectas' });
    }

    const passwordValida = await usuario.verificarPassword(password);
    if (!passwordValida) {
      return res.status(401).json({ ok: false, mensaje: 'Credenciales incorrectas' });
    }

    const token = generarToken(usuario);

    return res.json({
      ok: true,
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error del servidor', error: error.message });
  }
};

// POST /api/auth/registro
const registro = async (req, res) => {
  try {
    const { nombre, apellido, email, password, telefono } = req.body;

    if (!nombre || !apellido || !email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Todos los campos son requeridos' });
    }

    const existeUsuario = await Usuario.findOne({ where: { email } });
    if (existeUsuario) {
      return res.status(409).json({ ok: false, mensaje: 'El email ya está registrado' });
    }

    const usuario = await Usuario.create({
      nombre,
      apellido,
      email,
      password,
      telefono,
      rol: 'cliente',
    });

    const token = generarToken(usuario);

    return res.status(201).json({
      ok: true,
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error del servidor', error: error.message });
  }
};

// POST /api/auth/recuperar-password
const recuperarPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const usuario = await Usuario.findOne({ where: { email, activo: true } });

    // Responder igual aunque no exista (seguridad)
    if (!usuario) {
      return res.json({ ok: true, mensaje: 'Si el email existe, recibirás instrucciones' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 3600000); // 1 hora

    await usuario.update({ reset_token: token, reset_token_expiry: expiry });

    // En producción aquí se enviaría el email
    console.log(`Token de recuperación para ${email}: ${token}`);

    return res.json({ ok: true, mensaje: 'Si el email existe, recibirás instrucciones' });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error del servidor' });
  }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res) => {
  try {
    const { token, nueva_password } = req.body;

    if (!token || !nueva_password) {
      return res.status(400).json({ ok: false, mensaje: 'Token y nueva contraseña son requeridos' });
    }

    const usuario = await Usuario.findOne({
      where: { reset_token: token },
    });

    if (!usuario || !usuario.reset_token_expiry || usuario.reset_token_expiry < new Date()) {
      return res.status(400).json({ ok: false, mensaje: 'Token inválido o expirado' });
    }

    await usuario.update({
      password: nueva_password,
      reset_token: null,
      reset_token_expiry: null,
    });

    return res.json({ ok: true, mensaje: 'Contraseña actualizada correctamente' });
  } catch (error) {
    return res.status(500).json({ ok: false, mensaje: 'Error del servidor' });
  }
};

module.exports = { login, registro, recuperarPassword, resetPassword };
