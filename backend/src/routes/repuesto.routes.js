const express = require('express');
const router = express.Router();
const {
  listarRepuestos, obtenerRepuesto, crearRepuesto, actualizarRepuesto, eliminarRepuesto,
} = require('../controllers/repuestoController');
const { verificarToken, verificarRol } = require('../middleware/auth');

router.use(verificarToken);

router.get('/', listarRepuestos);
router.get('/:id', obtenerRepuesto);
router.post('/', verificarRol('admin'), crearRepuesto);
router.put('/:id', verificarRol('admin'), actualizarRepuesto);
router.delete('/:id', verificarRol('admin'), eliminarRepuesto);

module.exports = router;
