-- ============================================
-- SCHEMA COMPLETO - Base de Datos Incidentes
-- ============================================

-- Tabla de Categorías
CREATE TABLE categorias_incidente (
    id_categoria SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    icono VARCHAR(50) DEFAULT '📌',
    color VARCHAR(7) DEFAULT '#6c757d',
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Estados
CREATE TABLE estados_incidente (
    id_estado SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    descripcion TEXT,
    color VARCHAR(7) DEFAULT '#6c757d',
    orden INT DEFAULT 0,
    es_final BOOLEAN DEFAULT FALSE, -- Indica si es un estado terminal
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Severidades
CREATE TABLE severidades (
    id_severidad SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE,
    nivel INT NOT NULL, -- 1 (Baja) a 4 (Crítica)
    descripcion TEXT,
    color VARCHAR(7) DEFAULT '#ffc107',
    requiere_notificacion BOOLEAN DEFAULT FALSE,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla Principal de Incidentes
CREATE TABLE incidentes (
    id_incidente SERIAL PRIMARY KEY,
    
    -- Información básica
    codigo_incidente VARCHAR(50) UNIQUE NOT NULL, -- Ej: INC-2025-0001
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT NOT NULL,
    
    -- Clasificación
    id_categoria INT REFERENCES categorias_incidente(id_categoria),
    id_severidad INT REFERENCES severidades(id_severidad),
    id_estado INT REFERENCES estados_incidente(id_estado) DEFAULT 1,
    
    -- Fechas
    fecha_ocurrencia TIMESTAMP NOT NULL,
    fecha_deteccion TIMESTAMP DEFAULT NOW(),
    fecha_asignacion TIMESTAMP,
    fecha_resolucion TIMESTAMP,
    fecha_cierre TIMESTAMP,
    
    -- Usuarios (desde sistema PHP)
    usuario_reporta VARCHAR(100) NOT NULL, -- Usuario que reporta
    email_reporta VARCHAR(255),
    usuario_afectado VARCHAR(100), -- Usuario afectado (puede ser otro)
    usuario_asignado VARCHAR(100), -- Responsable de resolución
    
    -- Detalles técnicos
    ip_origen VARCHAR(45),
    navegador VARCHAR(200),
    sistema_operativo VARCHAR(100),
    sistema_afectado VARCHAR(200), -- Módulo/sistema afectado
    url_incidente TEXT, -- URL donde ocurrió
    
    -- Evidencias y archivos
    evidencias JSONB DEFAULT '[]', -- Array de objetos {nombre, url, tipo}
    logs_relacionados TEXT,
    
    -- Resolución
    acciones_inmediatas TEXT, -- Acciones tomadas de inmediato
    analisis_causa_raiz TEXT, -- Análisis de la causa
    solucion TEXT, -- Solución aplicada
    acciones_preventivas TEXT, -- Acciones para prevenir recurrencia
    lecciones_aprendidas TEXT,
    
    -- Tiempos (para métricas)
    tiempo_respuesta_minutos INT, -- Tiempo desde detección hasta asignación
    tiempo_resolucion_minutos INT, -- Tiempo desde asignación hasta resolución
    
    -- Prioridad y seguimiento
    prioridad INT DEFAULT 3, -- 1 (Muy alta) a 5 (Muy baja)
    requiere_escalamiento BOOLEAN DEFAULT FALSE,
    escalado_a VARCHAR(100), -- A quién se escaló
    
    -- Impacto
    usuarios_afectados INT DEFAULT 1,
    sistemas_afectados TEXT[], -- Array de sistemas
    impacto_financiero DECIMAL(10,2) DEFAULT 0.00,
    
    -- Metadata
    tags TEXT[], -- Array de etiquetas para búsqueda
    notas_internas TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP,
    deleted_by VARCHAR(100)
);

-- Tabla de Historial (Auditoría)
CREATE TABLE historial_incidente (
    id_historial SERIAL PRIMARY KEY,
    id_incidente INT REFERENCES incidentes(id_incidente) ON DELETE CASCADE,
    usuario VARCHAR(100) NOT NULL,
    accion VARCHAR(100) NOT NULL, -- 'Creado', 'Actualizado', 'Asignado', 'Resuelto', 'Cerrado', etc.
    campo_modificado VARCHAR(100), -- Campo que se modificó
    valor_anterior TEXT,
    valor_nuevo TEXT,
    descripcion TEXT,
    ip_usuario VARCHAR(45),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de Comentarios
CREATE TABLE comentarios_incidente (
    id_comentario SERIAL PRIMARY KEY,
    id_incidente INT REFERENCES incidentes(id_incidente) ON DELETE CASCADE,
    usuario VARCHAR(100) NOT NULL,
    comentario TEXT NOT NULL,
    es_interno BOOLEAN DEFAULT FALSE, -- Comentario interno (no visible para usuario reportante)
    archivos_adjuntos JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    is_deleted BOOLEAN DEFAULT FALSE
);

-- Tabla de Notificaciones
CREATE TABLE notificaciones_incidente (
    id_notificacion SERIAL PRIMARY KEY,
    id_incidente INT REFERENCES incidentes(id_incidente) ON DELETE CASCADE,
    usuario_destino VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL, -- 'asignacion', 'actualizacion', 'comentario', 'resolucion'
    mensaje TEXT NOT NULL,
    leida BOOLEAN DEFAULT FALSE,
    fecha_lectura TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================

CREATE INDEX idx_incidentes_codigo ON incidentes(codigo_incidente);
CREATE INDEX idx_incidentes_estado ON incidentes(id_estado);
CREATE INDEX idx_incidentes_severidad ON incidentes(id_severidad);
CREATE INDEX idx_incidentes_categoria ON incidentes(id_categoria);
CREATE INDEX idx_incidentes_fecha_ocurrencia ON incidentes(fecha_ocurrencia);
CREATE INDEX idx_incidentes_usuario_reporta ON incidentes(usuario_reporta);
CREATE INDEX idx_incidentes_usuario_asignado ON incidentes(usuario_asignado);
CREATE INDEX idx_incidentes_activos ON incidentes(is_deleted) WHERE is_deleted = FALSE;
CREATE INDEX idx_historial_incidente ON historial_incidente(id_incidente);
CREATE INDEX idx_comentarios_incidente ON comentarios_incidente(id_incidente);
CREATE INDEX idx_notificaciones_usuario ON notificaciones_incidente(usuario_destino, leida);

-- Índice para búsqueda de texto completo
CREATE INDEX idx_incidentes_busqueda ON incidentes USING gin(to_tsvector('spanish', titulo || ' ' || descripcion));

-- ============================================
-- TRIGGERS
-- ============================================

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_incidentes_updated_at
    BEFORE UPDATE ON incidentes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comentarios_updated_at
    BEFORE UPDATE ON comentarios_incidente
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger para generar código automático de incidente
CREATE OR REPLACE FUNCTION generar_codigo_incidente()
RETURNS TRIGGER AS $$
DECLARE
    anio VARCHAR(4);
    consecutivo INT;
    nuevo_codigo VARCHAR(50);
BEGIN
    anio := EXTRACT(YEAR FROM NOW())::VARCHAR;
    
    -- Obtener el siguiente consecutivo del año
    SELECT COALESCE(MAX(CAST(SUBSTRING(codigo_incidente FROM '\d+$') AS INT)), 0) + 1
    INTO consecutivo
    FROM incidentes
    WHERE codigo_incidente LIKE 'INC-' || anio || '-%';
    
    -- Generar código: INC-2025-0001
    nuevo_codigo := 'INC-' || anio || '-' || LPAD(consecutivo::TEXT, 4, '0');
    NEW.codigo_incidente := nuevo_codigo;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generar_codigo_antes_insert
    BEFORE INSERT ON incidentes
    FOR EACH ROW
    WHEN (NEW.codigo_incidente IS NULL OR NEW.codigo_incidente = '')
    EXECUTE FUNCTION generar_codigo_incidente();

-- Trigger para calcular tiempos
CREATE OR REPLACE FUNCTION calcular_tiempos_incidente()
RETURNS TRIGGER AS $$
BEGIN
    -- Calcular tiempo de respuesta (detección -> asignación)
    IF NEW.fecha_asignacion IS NOT NULL AND OLD.fecha_asignacion IS NULL THEN
        NEW.tiempo_respuesta_minutos := EXTRACT(EPOCH FROM (NEW.fecha_asignacion - NEW.fecha_deteccion)) / 60;
    END IF;
    
    -- Calcular tiempo de resolución (asignación -> resolución)
    IF NEW.fecha_resolucion IS NOT NULL AND OLD.fecha_resolucion IS NULL THEN
        NEW.tiempo_resolucion_minutos := EXTRACT(EPOCH FROM (NEW.fecha_resolucion - COALESCE(NEW.fecha_asignacion, NEW.fecha_deteccion))) / 60;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER calcular_tiempos_antes_update
    BEFORE UPDATE ON incidentes
    FOR EACH ROW
    EXECUTE FUNCTION calcular_tiempos_incidente();

-- ============================================
-- DATOS INICIALES
-- ============================================

-- Insertar Categorías
INSERT INTO categorias_incidente (nombre, descripcion, icono, color) VALUES
('Seguridad', 'Incidentes relacionados con seguridad y accesos', '🔒', '#dc3545'),
('Sistema', 'Errores del sistema o aplicación', '⚙️', '#6c757d'),
('Red', 'Problemas de conectividad o red', '🌐', '#17a2b8'),
('Base de Datos', 'Problemas con bases de datos', '🗄️', '#6610f2'),
('Aplicación', 'Errores en funcionalidades de la aplicación', '💻', '#007bff'),
('Usuario', 'Problemas reportados por usuarios', '👤', '#28a745'),
('Rendimiento', 'Problemas de rendimiento o lentitud', '⚡', '#ffc107'),
('Datos', 'Pérdida o corrupción de datos', '📊', '#fd7e14'),
('Infraestructura', 'Problemas de hardware o infraestructura', '🏗️', '#6f42c1'),
('Otros', 'Otros tipos de incidentes', '📌', '#6c757d');

-- Insertar Estados
INSERT INTO estados_incidente (nombre, descripcion, color, orden, es_final) VALUES
('Abierto', 'Incidente recién reportado', '#dc3545', 1, FALSE),
('Asignado', 'Incidente asignado a un responsable', '#fd7e14', 2, FALSE),
('En Proceso', 'Se está trabajando en la resolución', '#ffc107', 3, FALSE),
('En Espera', 'Esperando información o recursos', '#17a2b8', 4, FALSE),
('Resuelto', 'Incidente resuelto, pendiente de verificación', '#28a745', 5, FALSE),
('Cerrado', 'Incidente completamente cerrado', '#6c757d', 6, TRUE),
('Cancelado', 'Incidente cancelado o duplicado', '#343a40', 7, TRUE);

-- Insertar Severidades
INSERT INTO severidades (nombre, nivel, descripcion, color, requiere_notificacion) VALUES
('Baja', 1, 'Impacto mínimo, no afecta operaciones', '#28a745', FALSE),
('Media', 2, 'Impacto moderado, algunos usuarios afectados', '#ffc107', FALSE),
('Alta', 3, 'Impacto significativo, muchos usuarios afectados', '#fd7e14', TRUE),
('Crítica', 4, 'Impacto severo, sistema caído o seguridad comprometida', '#dc3545', TRUE);

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista de incidentes activos con información completa
CREATE OR REPLACE VIEW vista_incidentes_activos AS
SELECT 
    i.id_incidente,
    i.codigo_incidente,
    i.titulo,
    i.descripcion,
    c.nombre AS categoria,
    c.icono AS categoria_icono,
    c.color AS categoria_color,
    s.nombre AS severidad,
    s.nivel AS severidad_nivel,
    s.color AS severidad_color,
    e.nombre AS estado,
    e.color AS estado_color,
    i.fecha_ocurrencia,
    i.fecha_deteccion,
    i.usuario_reporta,
    i.usuario_asignado,
    i.tiempo_respuesta_minutos,
    i.tiempo_resolucion_minutos,
    i.prioridad,
    i.usuarios_afectados,
    i.created_at,
    i.updated_at
FROM incidentes i
LEFT JOIN categorias_incidente c ON i.id_categoria = c.id_categoria
LEFT JOIN severidades s ON i.id_severidad = s.id_severidad
LEFT JOIN estados_incidente e ON i.id_estado = e.id_estado
WHERE i.is_deleted = FALSE
ORDER BY i.created_at DESC;

-- Vista de métricas por categoría
CREATE OR REPLACE VIEW metricas_por_categoria AS
SELECT 
    c.nombre AS categoria,
    COUNT(i.id_incidente) AS total_incidentes,
    COUNT(CASE WHEN e.es_final = FALSE THEN 1 END) AS abiertos,
    COUNT(CASE WHEN e.nombre = 'Cerrado' THEN 1 END) AS cerrados,
    AVG(i.tiempo_resolucion_minutos) AS tiempo_promedio_resolucion,
    SUM(i.usuarios_afectados) AS total_usuarios_afectados
FROM categorias_incidente c
LEFT JOIN incidentes i ON c.id_categoria = i.id_categoria AND i.is_deleted = FALSE
LEFT JOIN estados_incidente e ON i.id_estado = e.id_estado
GROUP BY c.id_categoria, c.nombre
ORDER BY total_incidentes DESC;

-- ============================================
-- FUNCIONES ÚTILES
-- ============================================

-- Función para obtener estadísticas del dashboard
CREATE OR REPLACE FUNCTION obtener_estadisticas_dashboard()
RETURNS JSON AS $$
DECLARE
    resultado JSON;
BEGIN
    SELECT json_build_object(
        'total_incidentes', (SELECT COUNT(*) FROM incidentes WHERE is_deleted = FALSE),
        'incidentes_abiertos', (SELECT COUNT(*) FROM incidentes i JOIN estados_incidente e ON i.id_estado = e.id_estado WHERE i.is_deleted = FALSE AND e.es_final = FALSE),
        'incidentes_criticos', (SELECT COUNT(*) FROM incidentes WHERE id_severidad = 4 AND is_deleted = FALSE),
        'tiempo_promedio_resolucion', (SELECT ROUND(AVG(tiempo_resolucion_minutos)::numeric, 2) FROM incidentes WHERE tiempo_resolucion_minutos IS NOT NULL),
        'incidentes_hoy', (SELECT COUNT(*) FROM incidentes WHERE DATE(created_at) = CURRENT_DATE AND is_deleted = FALSE),
        'usuarios_afectados_total', (SELECT SUM(usuarios_afectados) FROM incidentes WHERE is_deleted = FALSE)
    ) INTO resultado;
    
    RETURN resultado;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- PERMISOS (Ajustar según tu configuración)
-- ============================================

-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO tu_usuario;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO tu_usuario;
