const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  // ⚠️ MODO DESARROLLO: Permitir acceso sin token
  if (process.env.NODE_ENV === 'development') {
    req.user = {
      user_id: 1,
      username: 'test_osi',
      user_type: 6,
      is_osi: true
    };
    return next();
  }

  // MODO PRODUCCIÓN: Verificar token
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token no proporcionado'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Token inválido o expirado'
    });
  }
};

const requireOSI = (req, res, next) => {
  if (!req.user || !req.user.is_osi) {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Solo usuarios OSI.'
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireOSI
};