const express = require('express');
const router = express.Router();
const { authenticateToken, requireOSI } = require('../middleware/auth.middleware');
const {
  getEstadisticas,
  getMetricasPorCategoria
} = require('../controllers/dashboard.controller');

// 🔒 Proteger todas las rutas
router.use(authenticateToken);
router.use(requireOSI);

router.get('/estadisticas', getEstadisticas);
router.get('/metricas-categoria', getMetricasPorCategoria);

module.exports = router;