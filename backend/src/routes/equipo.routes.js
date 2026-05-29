const express = require('express');
const router = express.Router();
const { listarEquipos } = require('../controllers/equipoController');
const { verificarToken, verificarRol } = require('../middleware/auth');

router.use(verificarToken);
router.get('/', verificarRol('admin', 'tecnico'), listarEquipos);

module.exports = router;
