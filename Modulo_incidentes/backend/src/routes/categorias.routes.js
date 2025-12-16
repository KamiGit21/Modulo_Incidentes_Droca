const express = require('express');
const router = express.Router();
const { authenticateToken, requireOSI } = require('../middleware/auth.middleware');
const {
  getCategorias,
  getEstados,
  getSeveridades
} = require('../controllers/categorias.controller');

// 🔒 Proteger todas las rutas
router.use(authenticateToken);
router.use(requireOSI);

router.get('/categorias', getCategorias);
router.get('/estados', getEstados);
router.get('/severidades', getSeveridades);

module.exports = router;