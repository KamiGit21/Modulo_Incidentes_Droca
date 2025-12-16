const { query } = require('../config/database');

class IncidenteModel {
  /**
   * Validar que existe un incidente
   */
  static async exists(id) {
    const result = await query(
      'SELECT id_incidente FROM incidentes WHERE id_incidente = $1 AND is_deleted = FALSE',
      [id]
    );
    return result.rows.length > 0;
  }

  /**
   * Obtener incidente completo
   */
  static async findById(id) {
    const result = await query(
      `SELECT 
        i.*,
        c.nombre as categoria_nombre,
        c.color as categoria_color,
        c.icono as categoria_icono,
        s.nombre as severidad_nombre,
        s.nivel as severidad_nivel,
        s.color as severidad_color,
        e.nombre as estado_nombre,
        e.color as estado_color,
        e.es_final as estado_es_final
       FROM incidentes i
       LEFT JOIN categorias_incidente c ON i.id_categoria = c.id_categoria
       LEFT JOIN severidades s ON i.id_severidad = s.id_severidad
       LEFT JOIN estados_incidente e ON i.id_estado = e.id_estado
       WHERE i.id_incidente = $1 AND i.is_deleted = FALSE`,
      [id]
    );
    return result.rows[0] || null;
  }

  /**
   * Buscar incidentes por código
   */
  static async findByCodigoIncidente(codigo) {
    const result = await query(
      'SELECT * FROM incidentes WHERE codigo_incidente = $1 AND is_deleted = FALSE',
      [codigo]
    );
    return result.rows[0] || null;
  }

  /**
   * Obtener incidentes por usuario
   */
  static async findByUsuario(username) {
    const result = await query(
      `SELECT * FROM vista_incidentes_activos 
       WHERE usuario_reporta = $1 OR usuario_asignado = $1 
       ORDER BY created_at DESC`,
      [username]
    );
    return result.rows;
  }

  /**
   * Obtener incidentes abiertos
   */
  static async findAbiertos() {
    const result = await query(
      `SELECT * FROM vista_incidentes_activos 
       WHERE estado NOT IN ('Cerrado', 'Cancelado') 
       ORDER BY severidad_nivel DESC, created_at DESC`
    );
    return result.rows;
  }

  /**
   * Obtener incidentes críticos
   */
  static async findCriticos() {
    const result = await query(
      `SELECT * FROM vista_incidentes_activos 
       WHERE severidad_nivel = 4 
       ORDER BY created_at DESC`
    );
    return result.rows;
  }

  /**
   * Estadísticas generales
   */
  static async getEstadisticas() {
    const result = await query('SELECT obtener_estadisticas_dashboard() as stats');
    return result.rows[0]?.stats || null;
  }
}

module.exports = IncidenteModel;