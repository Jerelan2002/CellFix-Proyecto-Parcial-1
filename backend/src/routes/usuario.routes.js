const express = require('express');
const router = express.Router();
const {
  listarUsuarios, obtenerUsuario, crearUsuario, actualizarUsuario, eliminarUsuario, listarTecnicos,
} = require('../controllers/usuarioController');
const { verificarToken, verificarRol } = require('../middleware/auth');

router.use(verificarToken);

router.get('/tecnicos', listarTecnicos);
router.get('/', verificarRol('admin'), listarUsuarios);
router.get('/:id', obtenerUsuario);
router.post('/', verificarRol('admin'), crearUsuario);
router.put('/:id', actualizarUsuario);
router.delete('/:id', verificarRol('admin'), eliminarUsuario);

module.exports = router;
