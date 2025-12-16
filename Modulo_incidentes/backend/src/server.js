const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Importar rutas
const authRoutes = require('./routes/auth.routes');
const incidentesRoutes = require('./routes/incidentes.routes');
const categoriasRoutes = require('./routes/categorias.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();
const PORT = process.env.PORT || 3001;

// ============================================
// MIDDLEWARES GLOBALES
// ============================================

// Seguridad
app.use(helmet());

// CORS
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    process.env.PHP_SYSTEM_URL
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ============================================
// RUTAS
// ============================================

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API de Incidentes funcionando correctamente',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Rutas de incidentes
app.use('/api/incidentes', incidentesRoutes);

// Rutas de catálogos (categorías, estados, severidades)
app.use('/api', categoriasRoutes);

// Rutas de dashboard
app.use('/api/dashboard', dashboardRoutes);

// ============================================
// MANEJO DE ERRORES
// ============================================

// Ruta no encontrada
app.use(notFoundHandler);

// Manejador global de errores
app.use(errorHandler);

// ============================================
// INICIAR SERVIDOR
// ============================================

// Verificar conexiones a bases de datos antes de iniciar
const startServer = async () => {
  try {
    // ✅ Verificar PostgreSQL (Base de datos de Incidentes)
    const { pool } = require('./config/database');
    await pool.query('SELECT NOW()');
    console.log('✅ Conexión exitosa a PostgreSQL (Base de datos Incidentes)');

    // ✅ Verificar MySQL en XAMPP (Sistema PHP)
    const { testConnection } = require('./services/phpIntegration.service');
    const mysqlConnected = await testConnection();
    
    if (!mysqlConnected) {
      console.warn('⚠️  ADVERTENCIA: No se pudo conectar a MySQL (XAMPP)');
      console.warn('⚠️  Asegúrate de que XAMPP esté corriendo y MySQL iniciado');
      console.warn('⚠️  El servidor continuará, pero la verificación OSI no funcionará');
    }

    // Iniciar servidor
    app.listen(PORT, () => {
      console.log('\n🚀 ========================================');
      console.log(`🔥 Servidor iniciado en puerto ${PORT}`);
      console.log(`📍 Entorno: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 URL: http://localhost:${PORT}`);
      console.log(`🏥 Health check: http://localhost:${PORT}/health`);
      console.log('🔒 Módulo exclusivo para usuarios OSI');
      console.log('\n📊 Bases de datos:');
      console.log('   🐘 PostgreSQL (Incidentes): ✅');
      console.log(`   🔥 MySQL XAMPP (PHP): ${mysqlConnected ? '✅' : '⚠️  NO CONECTADO'}`);
      console.log('========================================\n');
    });

  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error);
    console.error('\n🔍 Verifica:');
    console.error('   1. PostgreSQL está corriendo (puerto 5432)');
    console.error('   2. XAMPP está corriendo y MySQL iniciado (puerto 3306)');
    console.error('   3. Las credenciales en .env son correctas');
    console.error('   4. Las bases de datos existen\n');
    process.exit(1);
  }
};

// Manejo de errores no capturados
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Rejection:', error);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Manejo de señales de terminación
process.on('SIGTERM', () => {
  console.log('⚠️  SIGTERM recibido. Cerrando servidor...');
  const { closePool } = require('./services/phpIntegration.service');
  closePool().then(() => process.exit(0));
});

process.on('SIGINT', () => {
  console.log('⚠️  SIGINT recibido. Cerrando servidor...');
  const { closePool } = require('./services/phpIntegration.service');
  closePool().then(() => process.exit(0));
});

// Iniciar
startServer();

module.exports = app;