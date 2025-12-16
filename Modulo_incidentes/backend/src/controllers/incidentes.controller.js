const { query, getClient } = require('../config/database');
const { logSecurityEvent } = require('../services/phpIntegration.service');

/**
 * Obtener todos los incidentes con filtros
 */
const getIncidentes = async (req, res) => {
  try {
    const {
      estado,
      severidad,
      categoria,
      usuario_reporta,
      usuario_asignado,
      fecha_inicio,
      fecha_fin,
      busqueda,
      page = 1,
      limit = 20,
      order_by = 'created_at',
      order_dir = 'DESC'
    } = req.query;

    let whereClause = ['i.is_deleted = FALSE'];
    let params = [];
    let paramIndex = 1;

    // Filtros
    if (estado) {
      whereClause.push(`i.id_estado = $${paramIndex}`);
      params.push(estado);
      paramIndex++;
    }

    if (severidad) {
      whereClause.push(`i.id_severidad = $${paramIndex}`);
      params.push(severidad);
      paramIndex++;
    }

    if (categoria) {
      whereClause.push(`i.id_categoria = $${paramIndex}`);
      params.push(categoria);
      paramIndex++;
    }

    if (usuario_reporta) {
      whereClause.push(`i.usuario_reporta = $${paramIndex}`);
      params.push(usuario_reporta);
      paramIndex++;
    }

    if (usuario_asignado) {
      whereClause.push(`i.usuario_asignado = $${paramIndex}`);
      params.push(usuario_asignado);
      paramIndex++;
    }

    if (fecha_inicio) {
      whereClause.push(`i.fecha_ocurrencia >= $${paramIndex}`);
      params.push(fecha_inicio);
      paramIndex++;
    }

    if (fecha_fin) {
      whereClause.push(`i.fecha_ocurrencia <= $${paramIndex}`);
      params.push(fecha_fin);
      paramIndex++;
    }

    if (busqueda) {
      whereClause.push(`(i.titulo ILIKE $${paramIndex} OR i.descripcion ILIKE $${paramIndex} OR i.codigo_incidente ILIKE $${paramIndex})`);
      params.push(`%${busqueda}%`);
      paramIndex++;
    }

    const whereString = whereClause.join(' AND ');

    // Contar total
    const countResult = await query(
      `SELECT COUNT(*) as total FROM incidentes i WHERE ${whereString}`,
      params
    );
    const total = parseInt(countResult.rows[0].total);

    // Calcular paginación
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(total / limit);

    // Obtener incidentes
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
        e.color as estado_color
       FROM incidentes i
       LEFT JOIN categorias_incidente c ON i.id_categoria = c.id_categoria
       LEFT JOIN severidades s ON i.id_severidad = s.id_severidad
       LEFT JOIN estados_incidente e ON i.id_estado = e.id_estado
       WHERE ${whereString}
       ORDER BY i.${order_by} ${order_dir}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages
      }
    });

  } catch (error) {
    console.error('Error al obtener incidentes:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener incidentes',
      error: error.message
    });
  }
};

/**
 * Obtener incidente por ID
 */
const getIncidenteById = async (req, res) => {
  try {
    const { id } = req.params;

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

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Incidente no encontrado'
      });
    }

    // Obtener comentarios
    const comentarios = await query(
      `SELECT * FROM comentarios_incidente 
       WHERE id_incidente = $1 AND is_deleted = FALSE 
       ORDER BY created_at DESC`,
      [id]
    );

    // Obtener historial
    const historial = await query(
      `SELECT * FROM historial_incidente 
       WHERE id_incidente = $1 
       ORDER BY created_at DESC`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...result.rows[0],
        comentarios: comentarios.rows,
        historial: historial.rows
      }
    });

  } catch (error) {
    console.error('Error al obtener incidente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener incidente',
      error: error.message
    });
  }
};

/**
 * Crear nuevo incidente
 */
const createIncidente = async (req, res) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');

    const {
      titulo,
      descripcion,
      id_categoria,
      id_severidad,
      fecha_ocurrencia,
      usuario_afectado,
      ip_origen,
      navegador,
      sistema_operativo,
      sistema_afectado,
      url_incidente,
      prioridad = 3,
      usuarios_afectados = 1,
      tags = []
    } = req.body;

    const { username } = req.user;

    // Validaciones
    if (!titulo || !descripcion || !id_categoria || !id_severidad || !fecha_ocurrencia) {
      throw new Error('Faltan campos obligatorios');
    }

    // Insertar incidente
    const result = await client.query(
      `INSERT INTO incidentes (
        titulo, descripcion, id_categoria, id_severidad, 
        fecha_ocurrencia, usuario_reporta, usuario_afectado,
        ip_origen, navegador, sistema_operativo, sistema_afectado,
        url_incidente, prioridad, usuarios_afectados, tags
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *`,
      [
        titulo, descripcion, id_categoria, id_severidad,
        fecha_ocurrencia, username, usuario_afectado || username,
        ip_origen, navegador, sistema_operativo, sistema_afectado,
        url_incidente, prioridad, usuarios_afectados, tags
      ]
    );

    const nuevoIncidente = result.rows[0];

    // Registrar en historial
    await client.query(
      `INSERT INTO historial_incidente (id_incidente, usuario, accion, descripcion, ip_usuario)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        nuevoIncidente.id_incidente,
        username,
        'CREADO',
        `Incidente creado: ${titulo}`,
        req.ip
      ]
    );

    await client.query('COMMIT');

    // Log de seguridad en sistema PHP
    await logSecurityEvent(
      'INCIDENTE_CREADO',
      username,
      'INFO',
      `Nuevo incidente registrado: ${nuevoIncidente.codigo_incidente}`,
      req.ip
    );

    res.status(201).json({
      success: true,
      message: 'Incidente creado exitosamente',
      data: nuevoIncidente
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al crear incidente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear incidente',
      error: error.message
    });
  } finally {
    client.release();
  }
};

/**
 * Actualizar incidente
 */
const updateIncidente = async (req, res) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { username } = req.user;
    const updates = req.body;

    // Obtener incidente actual
    const currentResult = await client.query(
      'SELECT * FROM incidentes WHERE id_incidente = $1 AND is_deleted = FALSE',
      [id]
    );

    if (currentResult.rows.length === 0) {
      throw new Error('Incidente no encontrado');
    }

    const currentIncidente = currentResult.rows[0];

    // Construir query de actualización
    const campos = [];
    const valores = [];
    let paramIndex = 1;

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined && key !== 'id_incidente') {
        campos.push(`${key} = $${paramIndex}`);
        valores.push(updates[key]);
        paramIndex++;
      }
    });

    if (campos.length === 0) {
      throw new Error('No hay campos para actualizar');
    }

    valores.push(id);

    const result = await client.query(
      `UPDATE incidentes SET ${campos.join(', ')}, updated_at = NOW() 
       WHERE id_incidente = $${paramIndex} 
       RETURNING *`,
      valores
    );

    const incidenteActualizado = result.rows[0];

    // Registrar cambios en historial
    for (const key of Object.keys(updates)) {
      if (currentIncidente[key] !== updates[key]) {
        await client.query(
          `INSERT INTO historial_incidente (id_incidente, usuario, accion, campo_modificado, valor_anterior, valor_nuevo, ip_usuario)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            id,
            username,
            'ACTUALIZADO',
            key,
            String(currentIncidente[key]),
            String(updates[key]),
            req.ip
          ]
        );
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Incidente actualizado exitosamente',
      data: incidenteActualizado
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al actualizar incidente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al actualizar incidente',
      error: error.message
    });
  } finally {
    client.release();
  }
};

/**
 * Eliminar incidente (soft delete)
 */
const deleteIncidente = async (req, res) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { username } = req.user;

    const result = await client.query(
      `UPDATE incidentes 
       SET is_deleted = TRUE, deleted_at = NOW(), deleted_by = $1 
       WHERE id_incidente = $2 AND is_deleted = FALSE
       RETURNING codigo_incidente`,
      [username, id]
    );

    if (result.rows.length === 0) {
      throw new Error('Incidente no encontrado');
    }

    // Registrar en historial
    await client.query(
      `INSERT INTO historial_incidente (id_incidente, usuario, accion, descripcion, ip_usuario)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, username, 'ELIMINADO', 'Incidente eliminado', req.ip]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Incidente eliminado exitosamente'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al eliminar incidente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al eliminar incidente',
      error: error.message
    });
  } finally {
    client.release();
  }
};

/**
 * Cambiar estado del incidente
 */
const changeStatus = async (req, res) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { id_estado, comentario } = req.body;
    const { username } = req.user;

    // Actualizar estado
    const result = await client.query(
      `UPDATE incidentes 
       SET id_estado = $1,
           fecha_resolucion = CASE WHEN $1 = 5 THEN NOW() ELSE fecha_resolucion END,
           fecha_cierre = CASE WHEN $1 = 6 THEN NOW() ELSE fecha_cierre END
       WHERE id_incidente = $2 
       RETURNING *`,
      [id_estado, id]
    );

    if (result.rows.length === 0) {
      throw new Error('Incidente no encontrado');
    }

    // Obtener nombre del estado
    const estadoResult = await client.query(
      'SELECT nombre FROM estados_incidente WHERE id_estado = $1',
      [id_estado]
    );
    const estadoNombre = estadoResult.rows[0]?.nombre || 'Desconocido';

    // Registrar en historial
    await client.query(
      `INSERT INTO historial_incidente (id_incidente, usuario, accion, descripcion, ip_usuario)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, username, 'CAMBIO_ESTADO', `Estado cambiado a: ${estadoNombre}`, req.ip]
    );

    // Agregar comentario si existe
    if (comentario) {
      await client.query(
        `INSERT INTO comentarios_incidente (id_incidente, usuario, comentario, es_interno)
         VALUES ($1, $2, $3, FALSE)`,
        [id, username, comentario]
      );
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Estado actualizado exitosamente',
      data: result.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al cambiar estado:', error);
    res.status(500).json({
      success: false,
      message: 'Error al cambiar estado',
      error: error.message
    });
  } finally {
    client.release();
  }
};

/**
 * Asignar incidente a usuario
 */
const assignIncidente = async (req, res) => {
  const client = await getClient();
  
  try {
    await client.query('BEGIN');

    const { id } = req.params;
    const { usuario_asignado } = req.body;
    const { username } = req.user;

    const result = await client.query(
      `UPDATE incidentes 
       SET usuario_asignado = $1, fecha_asignacion = NOW(), id_estado = 2
       WHERE id_incidente = $2 
       RETURNING *`,
      [usuario_asignado, id]
    );

    if (result.rows.length === 0) {
      throw new Error('Incidente no encontrado');
    }

    // Registrar en historial
    await client.query(
      `INSERT INTO historial_incidente (id_incidente, usuario, accion, descripcion, ip_usuario)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, username, 'ASIGNADO', `Incidente asignado a: ${usuario_asignado}`, req.ip]
    );

    // Crear notificación
    await client.query(
      `INSERT INTO notificaciones_incidente (id_incidente, usuario_destino, tipo, mensaje)
       VALUES ($1, $2, $3, $4)`,
      [id, usuario_asignado, 'asignacion', `Se te ha asignado un nuevo incidente: ${result.rows[0].codigo_incidente}`]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Incidente asignado exitosamente',
      data: result.rows[0]
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al asignar incidente:', error);
    res.status(500).json({
      success: false,
      message: 'Error al asignar incidente',
      error: error.message
    });
  } finally {
    client.release();
  }
};

/**
 * Agregar comentario
 */
const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { comentario, es_interno = false } = req.body;
    const { username } = req.user;

    if (!comentario) {
      return res.status(400).json({
        success: false,
        message: 'El comentario no puede estar vacío'
      });
    }

    const result = await query(
      `INSERT INTO comentarios_incidente (id_incidente, usuario, comentario, es_interno)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [id, username, comentario, es_interno]
    );

    // Registrar en historial
    await query(
      `INSERT INTO historial_incidente (id_incidente, usuario, accion, descripcion)
       VALUES ($1, $2, $3, $4)`,
      [id, username, 'COMENTARIO', 'Nuevo comentario agregado']
    );

    res.status(201).json({
      success: true,
      message: 'Comentario agregado exitosamente',
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Error al agregar comentario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al agregar comentario',
      error: error.message
    });
  }
};

module.exports = {
  getIncidentes,
  getIncidenteById,
  createIncidente,
  updateIncidente,
  deleteIncidente,
  changeStatus,
  assignIncidente,
  addComment
};