const express = require('express');
const router = express.Router();
const { verifyPHPToken, generateToken } = require('../config/jwt');
const { verifyUserIsOSI, getUserInfo } = require('../services/phpIntegration.service');
const { authenticateToken } = require('../middleware/auth.middleware');

/**
 * Verificar token PHP y generar token JWT propio
 * POST /api/auth/verify-php-token
 */
router.post('/verify-php-token', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token no proporcionado'
      });
    }

    // Verificar token PHP
    const phpPayload = verifyPHPToken(token);

    // Verificar que sea usuario OSI
    const isOSI = await verifyUserIsOSI(phpPayload.user_id);

    if (!isOSI) {
      return res.status(403).json({
        success: false,
        message: 'Acceso denegado. Solo usuarios OSI pueden acceder.',
        code: 'NOT_OSI_USER'
      });
    }

    // Obtener información completa del usuario
    const userInfo = await getUserInfo(phpPayload.user_id);

    // Generar nuevo token JWT para este sistema
    const jwtToken = generateToken({
      user_id: phpPayload.user_id,
      username: phpPayload.username,
      user_type: phpPayload.user_type,
      is_osi: true
    });

    res.json({
      success: true,
      data: {
        token: jwtToken,
        user: {
          user_id: phpPayload.user_id,
          username: phpPayload.username,
          nombre_completo: `${userInfo.Nombre} ${userInfo.Apellido} ${userInfo.Apellido2 || ''}`.trim(),
          correo: userInfo.Correo,
          rol: userInfo.NombreRol,
          cargo: userInfo.NombreCargo,
          is_osi: true
        }
      }
    });

  } catch (error) {
    console.error('Error al verificar token PHP:', error);
    res.status(401).json({
      success: false,
      message: error.message || 'Token inválido o expirado'
    });
  }
});

/**
 * Obtener información del usuario actual
 * GET /api/auth/me
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const { user_id } = req.user;

    const userInfo = await getUserInfo(user_id);

    if (!userInfo) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: {
        user_id: userInfo.idTrabajador,
        username: userInfo.Usuario,
        nombre_completo: `${userInfo.Nombre} ${userInfo.Apellido} ${userInfo.Apellido2 || ''}`.trim(),
        correo: userInfo.Correo,
        telefono: userInfo.Telefono,
        rol: userInfo.NombreRol,
        cargo: userInfo.NombreCargo,
        is_osi: true
      }
    });

  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener información del usuario'
    });
  }
});

/**
 * Obtener lista de usuarios OSI (para asignaciones)
 * GET /api/auth/usuarios-osi
 */
router.get('/usuarios-osi', authenticateToken, async (req, res) => {
  try {
    const { getOSIUsers } = require('../services/phpIntegration.service');
    const usuarios = await getOSIUsers();

    res.json({
      success: true,
      data: usuarios
    });

  } catch (error) {
    console.error('Error al obtener usuarios OSI:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener usuarios OSI'
    });
  }
});

module.exports = router;