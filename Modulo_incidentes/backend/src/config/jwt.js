const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Generar token JWT
 */
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN
  });
};

/**
 * Verificar token JWT
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new Error('Token inválido o expirado');
  }
};

/**
 * Decodificar token sin verificar (para debugging)
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

/**
 * Verificar token del sistema PHP
 * El sistema PHP envía tokens en formato: base64(payload).signature
 */
const verifyPHPToken = (token) => {
  const PHP_SHARED_SECRET = process.env.PHP_SHARED_SECRET;
  
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new Error('Formato de token inválido');
  }
  
  const [payloadB64, signature] = parts;
  
  // Verificar firma
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', PHP_SHARED_SECRET)
    .update(payloadB64)
    .digest('hex');
  
  if (signature !== expectedSignature) {
    throw new Error('Firma de token inválida');
  }
  
  // Decodificar payload
  const payload = JSON.parse(Buffer.from(payloadB64, 'base64').toString());
  
  // Verificar expiración
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Token expirado');
  }
  
  return payload;
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
  verifyPHPToken
};