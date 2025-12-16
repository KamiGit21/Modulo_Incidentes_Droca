const { query } = require('../config/database');

/**
 * Obtener estadísticas del dashboard
 */
const getEstadisticas = async (req, res) => {
  try {
    const result = await query('SELECT obtener_estadisticas_dashboard() as stats');
    
    res.json({
      success: true,
      data: result.rows[0].stats
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas'
    });
  }
};

/**
 * Obtener métricas por categoría
 */
const getMetricasPorCategoria = async (req, res) => {
  try {
    const result = await query('SELECT * FROM metricas_por_categoria');
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener métricas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener métricas'
    });
  }
};

module.exports = {
  getEstadisticas,
  getMetricasPorCategoria
};