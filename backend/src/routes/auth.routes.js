const express = require('express');
const router = express.Router();
const { login, registro, recuperarPassword, resetPassword } = require('../controllers/authController');

router.post('/login', login);
router.post('/registro', registro);
router.post('/recuperar-password', recuperarPassword);
router.post('/reset-password', resetPassword);

module.exports = router;
