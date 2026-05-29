const express = require('express');
const router = express.Router();
const {
  listarReparaciones, obtenerReparacion, buscarPorCodigo,
  crearReparacion, actualizarReparacion, eliminarReparacion, solicitarReparacion,
} = require('../controllers/reparacionController');
const { verificarToken, verificarRol } = require('../middleware/auth');

// Ruta pública para consulta de estado
router.get('/buscar/:codigo', buscarPorCodigo);

// Rutas protegidas
router.use(verificarToken);

router.post('/solicitar', verificarRol('cliente'), solicitarReparacion);
router.get('/', listarReparaciones);
router.get('/:id', obtenerReparacion);
router.post('/', verificarRol('admin', 'tecnico'), crearReparacion);
router.put('/:id', verificarRol('admin', 'tecnico'), actualizarReparacion);
router.delete('/:id', verificarRol('admin'), eliminarReparacion);

module.exports = router;
