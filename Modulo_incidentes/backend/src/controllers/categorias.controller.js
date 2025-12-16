const { query } = require('../config/database');

/**
 * Obtener todas las categorías
 */
const getCategorias = async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM categorias_incidente 
       WHERE activo = TRUE 
       ORDER BY nombre`
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener categorías'
    });
  }
};

/**
 * Obtener todos los estados
 */
const getEstados = async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM estados_incidente 
       WHERE activo = TRUE 
       ORDER BY orden`
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener estados:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estados'
    });
  }
};

/**
 * Obtener todas las severidades
 */
const getSeveridades = async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM severidades 
       WHERE activo = TRUE 
       ORDER BY nivel`
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener severidades:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener severidades'
    });
  }
};

module.exports = {
  getCategorias,
  getEstados,
  getSeveridades
};