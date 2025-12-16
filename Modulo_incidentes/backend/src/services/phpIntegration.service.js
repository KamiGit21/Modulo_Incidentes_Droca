const mysql = require('mysql2/promise');
require('dotenv').config();

// Configuración de conexión a MySQL del sistema PHP (XAMPP)
const mysqlConfig = {
  host: process.env.PHP_DB_HOST || 'localhost',
  port: process.env.PHP_DB_PORT || 3306,
  database: process.env.PHP_DB_NAME || 'droca',
  user: process.env.PHP_DB_USER || 'root',
  password: process.env.PHP_DB_PASSWORD || '', // En XAMPP por defecto es vacío
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: 'Z' // UTC
};

// Pool de conexiones MySQL
let mysqlPool;

try {
  mysqlPool = mysql.createPool(mysqlConfig);
  console.log('✅ Pool de conexiones MySQL creado para sistema PHP');
} catch (error) {
  console.error('❌ Error al crear pool MySQL:', error);
}

/**
 * 🔍 Verificar si un usuario es OSI
 * Consulta directamente en la base de datos MySQL del sistema PHP (XAMPP)
 */
const verifyUserIsOSI = async (userId) => {
  let connection;
  try {
    connection = await mysqlPool.getConnection();
    
    // Query para verificar si el usuario tiene el rol OSI (idRol = 6)
    const [rows] = await connection.query(
      `SELECT 
        t.idTrabajador, 
        t.Usuario, 
        t.idRol, 
        r.NombreRol
       FROM trabajador t
       INNER JOIN rol r ON t.idRol = r.idRol
       WHERE t.idTrabajador = ? 
       AND t.EstadoCuenta = 'Activo'
       AND t.is_deleted = 0
       AND t.idRol = 6`, // 🔒 idRol = 6 es OSI
      [userId]
    );

    return rows.length > 0;
    
  } catch (error) {
    console.error('❌ Error al verificar usuario OSI en MySQL:', error);
    throw new Error('Error al verificar permisos en el sistema principal');
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Obtener información completa del usuario desde MySQL (XAMPP)
 */
const getUserInfo = async (userId) => {
  let connection;
  try {
    connection = await mysqlPool.getConnection();
    
    const [rows] = await connection.query(
      `SELECT 
        t.idTrabajador,
        t.Usuario,
        t.Nombre,
        t.Apellido,
        t.Apellido2,
        t.Correo,
        t.Telefono,
        r.idRol,
        r.NombreRol,
        c.idCargo,
        c.NombreCargo
       FROM trabajador t
       INNER JOIN rol r ON t.idRol = r.idRol
       LEFT JOIN cargo c ON t.idCargo = c.idCargo
       WHERE t.idTrabajador = ? 
       AND t.EstadoCuenta = 'Activo'
       AND t.is_deleted = 0`,
      [userId]
    );

    return rows.length > 0 ? rows[0] : null;
    
  } catch (error) {
    console.error('❌ Error al obtener información del usuario en MySQL:', error);
    throw error;
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Registrar evento en el log de seguridad del sistema PHP (MySQL)
 */
const logSecurityEvent = async (evento, usuario, nivel, descripcion, ipAddress) => {
  let connection;
  try {
    connection = await mysqlPool.getConnection();
    
    await connection.query(
      `INSERT INTO log_seguridad (evento, usuario, nivel_log, descripcion, ip_address, user_agent, fecha_hora)
       VALUES (?, ?, ?, ?, ?, 'Módulo Incidentes Node.js', NOW())`,
      [evento, usuario, nivel, descripcion, ipAddress]
    );
    
    console.log(`✅ Evento registrado en log de seguridad PHP: ${evento}`);
    
  } catch (error) {
    console.error('❌ Error al registrar en log de seguridad MySQL:', error);
    // No lanzar error para no detener el flujo principal
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Obtener lista de usuarios OSI activos
 */
const getOSIUsers = async () => {
  let connection;
  try {
    connection = await mysqlPool.getConnection();
    
    const [rows] = await connection.query(
      `SELECT 
        t.idTrabajador,
        t.Usuario,
        CONCAT(t.Nombre, ' ', t.Apellido, ' ', COALESCE(t.Apellido2, '')) AS nombreCompleto,
        t.Correo
       FROM trabajador t
       WHERE t.idRol = 6
       AND t.EstadoCuenta = 'Activo'
       AND t.is_deleted = 0
       ORDER BY t.Nombre`
    );

    return rows;
    
  } catch (error) {
    console.error('❌ Error al obtener usuarios OSI en MySQL:', error);
    throw error;
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Verificar conexión a MySQL (XAMPP)
 */
const testConnection = async () => {
  let connection;
  try {
    connection = await mysqlPool.getConnection();
    await connection.query('SELECT 1');
    console.log('✅ Conexión exitosa a MySQL (XAMPP) - Sistema PHP');
    return true;
  } catch (error) {
    console.error('❌ Error al conectar con MySQL (XAMPP):', error.message);
    return false;
  } finally {
    if (connection) connection.release();
  }
};

/**
 * Cerrar pool de conexiones
 */
const closePool = async () => {
  try {
    await mysqlPool.end();
    console.log('✅ Pool de conexiones MySQL cerrado');
  } catch (error) {
    console.error('❌ Error al cerrar pool MySQL:', error);
  }
};

module.exports = {
  verifyUserIsOSI,
  getUserInfo,
  logSecurityEvent,
  getOSIUsers,
  testConnection,
  closePool
};