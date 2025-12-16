const express = require('express');
const router = express.Router();
const { authenticateToken, requireOSI } = require('../middleware/auth.middleware');
const {
  getIncidentes,
  getIncidenteById,
  createIncidente,
  updateIncidente,
  deleteIncidente,
  changeStatus,
  assignIncidente,
  addComment
} = require('../controllers/incidentes.controller');

// 🔒 Proteger TODAS las rutas - Solo usuarios OSI
router.use(authenticateToken);
router.use(requireOSI);

// Rutas principales
router.get('/', getIncidentes);
router.get('/:id', getIncidenteById);
router.post('/', createIncidente);
router.put('/:id', updateIncidente);
router.delete('/:id', deleteIncidente);

// Rutas específicas
router.patch('/:id/estado', changeStatus);
router.patch('/:id/asignar', assignIncidente);
router.post('/:id/comentarios', addComment);

module.exports = router;