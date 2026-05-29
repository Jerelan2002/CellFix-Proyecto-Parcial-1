const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const { connectDB } = require('./config/database');

// Importar modelos para que se registren en Sequelize
require('./models/Usuario');
require('./models/Cliente');
require('./models/Equipo');
require('./models/Reparacion');
require('./models/Repuesto');

// Importar rutas
const authRoutes = require('./routes/auth.routes');
const usuarioRoutes = require('./routes/usuario.routes');
const reparacionRoutes = require('./routes/reparacion.routes');
const repuestoRoutes = require('./routes/repuesto.routes');
const equipoRoutes = require('./routes/equipo.routes');

const app = express();

// Middlewares globales
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/reparaciones', reparacionRoutes);
app.use('/api/repuestos', repuestoRoutes);
app.use('/api/equipos', equipoRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, mensaje: 'Servidor funcionando', timestamp: new Date() });
});

// Manejo de rutas no encontradas
app.use('*', (req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' });
});

// Manejo global de errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 5000;

// Función para crear usuario admin por defecto
const crearAdminPorDefecto = async () => {
  try {
    const Usuario = require('./models/Usuario');
    const usuarioExistente = await Usuario.findOne({ where: { email: 'admin@cellfix.com' } });

    if (!usuarioExistente) {
      await Usuario.create({
        nombre: 'Admin',
        apellido: 'CellFix',
        email: 'admin@cellfix.com',
        password: '123456',
        rol: 'admin',
        activo: true
      });
      console.log('✅ Usuario admin creado: admin@cellfix.com / 123456');
    }
  } catch (error) {
    console.error('⚠️ Error al crear usuario admin:', error.message);
  }
};

const iniciar = async () => {
  await connectDB();
  await crearAdminPorDefecto();
  app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📊 Entorno: ${process.env.NODE_ENV}`);
  });
};

iniciar();

module.exports = app;
