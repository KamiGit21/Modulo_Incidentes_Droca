<template>
  <div v-if="loading" class="loading-wrapper">
    <Loading message="Cargando detalle..." />
  </div>

  <div v-else-if="incidente" class="detalle-wrapper">
    <!-- Header -->
    <div class="detalle-header">
      <div class="header-content">
        <div class="header-top">
          <div>
            <p class="codigo-label">Código de Incidente</p>
            <p class="codigo-valor">{{ incidente.codigo_incidente }}</p>
          </div>
          <div class="badges-grupo">
            <span 
              class="badge-custom" 
              :style="{ 
                backgroundColor: incidente.severidad_color + '20', 
                color: incidente.severidad_color,
                borderColor: incidente.severidad_color
              }"
            >
              {{ incidente.severidad_nombre }}
            </span>
            <span 
              class="badge-estado" 
              :style="{ 
                backgroundColor: incidente.estado_color + '20', 
                color: incidente.estado_color,
                borderColor: incidente.estado_color
              }"
            >
              <span class="estado-dot" :style="{ backgroundColor: incidente.estado_color }"></span>
              {{ incidente.estado_nombre }}
            </span>
          </div>
        </div>
        <h2 class="titulo-incidente">{{ incidente.titulo }}</h2>
      </div>
    </div>

    <!-- Información Principal -->
    <div class="info-card">
      <h3 class="card-titulo">Información General</h3>
      <div class="info-grid">
        <div class="info-item">
          <p class="info-label">Categoría</p>
          <p class="info-valor">{{ incidente.categoria_nombre }}</p>
        </div>
        <div class="info-item">
          <p class="info-label">Fecha de Ocurrencia</p>
          <p class="info-valor">{{ formatFecha(incidente.fecha_ocurrencia) }}</p>
        </div>
        <div class="info-item">
          <p class="info-label">Reportado por</p>
          <p class="info-valor">{{ incidente.usuario_reporta }}</p>
        </div>
        <div class="info-item">
          <p class="info-label">Asignado a</p>
          <p class="info-valor">{{ incidente.usuario_asignado || 'Sin asignar' }}</p>
        </div>
      </div>
    </div>

    <!-- Descripción -->
    <div class="descripcion-card">
      <h3 class="card-titulo">Descripción del Incidente</h3>
      <p class="descripcion-texto">{{ incidente.descripcion }}</p>
    </div>

    <!-- Información Técnica -->
    <div v-if="incidente.sistema_afectado || incidente.ip_origen" class="tecnica-card">
      <h3 class="card-titulo">Información Técnica</h3>
      <div class="tecnica-grid">
        <div v-if="incidente.sistema_afectado" class="tecnica-item">
          <p class="info-label">Sistema Afectado</p>
          <p class="info-valor">{{ incidente.sistema_afectado }}</p>
        </div>
        <div v-if="incidente.ip_origen" class="tecnica-item">
          <p class="info-label">IP de Origen</p>
          <p class="info-valor codigo-font">{{ incidente.ip_origen }}</p>
        </div>
        <div v-if="incidente.navegador" class="tecnica-item">
          <p class="info-label">Navegador</p>
          <p class="info-valor">{{ incidente.navegador }}</p>
        </div>
        <div v-if="incidente.url_incidente" class="tecnica-item">
          <p class="info-label">URL</p>
          <a :href="incidente.url_incidente" target="_blank" class="url-link">
            {{ incidente.url_incidente }}
          </a>
        </div>
      </div>
    </div>

    <!-- Comentarios -->
    <div class="comentarios-card">
      <h3 class="card-titulo">Comentarios</h3>
      
      <div v-if="incidente.comentarios && incidente.comentarios.length > 0" class="comentarios-lista">
        <div v-for="comentario in incidente.comentarios" :key="comentario.id_comentario" class="comentario-item">
          <div class="comentario-header">
            <p class="comentario-usuario">{{ comentario.usuario }}</p>
            <p class="comentario-fecha">{{ formatFecha(comentario.created_at) }}</p>
          </div>
          <p class="comentario-texto">{{ comentario.comentario }}</p>
        </div>
      </div>

      <div v-else class="sin-comentarios">
        <p class="sin-comentarios-texto">No hay comentarios todavía</p>
      </div>

      <!-- Agregar Comentario -->
      <div class="agregar-comentario">
        <input
          v-model="nuevoComentario"
          type="text"
          placeholder="Agregar un comentario..."
          class="comentario-input"
          @keyup.enter="agregarComentario"
        />
        <button
          @click="agregarComentario"
          :disabled="!nuevoComentario.trim()"
          class="comentario-btn"
        >
          Enviar
        </button>
      </div>
    </div>

    <!-- Acciones -->
    <div class="acciones-footer">
      <button @click="$emit('cerrar')" class="btn-cerrar">
        Cerrar
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import incidentesAPI from '@/services/incidentesAPI';
import Loading from '@/components/common/Loading.vue';

const props = defineProps({
  incidenteId: {
    type: Number,
    required: true
  }
});

const emit = defineEmits(['cerrar', 'incidente-actualizado']);

const incidente = ref(null);
const loading = ref(false);
const nuevoComentario = ref('');

const cargarIncidente = async () => {
  loading.value = true;
  try {
    const response = await incidentesAPI.getById(props.incidenteId);
    incidente.value = response.data;
  } catch (error) {
    console.error('Error al cargar incidente:', error);
    alert('Error al cargar el incidente');
    emit('cerrar');
  } finally {
    loading.value = false;
  }
};

const agregarComentario = async () => {
  if (!nuevoComentario.value.trim()) return;

  try {
    await incidentesAPI.addComment(props.incidenteId, nuevoComentario.value);
    nuevoComentario.value = '';
    await cargarIncidente();
    emit('incidente-actualizado');
  } catch (error) {
    console.error('Error al agregar comentario:', error);
    alert('Error al agregar comentario');
  }
};

const formatFecha = (fecha) => {
  return new Date(fecha).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

onMounted(() => {
  cargarIncidente();
});
</script>

<style scoped>
.loading-wrapper {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.detalle-wrapper {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Header */
.detalle-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 2rem;
  color: white;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3);
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.codigo-label {
  font-size: 0.875rem;
  opacity: 0.9;
  margin: 0 0 0.25rem 0;
}

.codigo-valor {
  font-size: 1.5rem;
  font-family: 'Courier New', monospace;
  font-weight: 700;
  margin: 0;
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  display: inline-block;
}

.badges-grupo {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.badge-custom,
.badge-estado {
  padding: 0.5rem 1rem;
  border-radius: 50px;
  font-size: 0.875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 2px solid;
  background: white !important;
}

.badge-estado {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.estado-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.titulo-incidente {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.3;
}

/* Cards */
.info-card,
.descripcion-card,
.tecnica-card,
.comentarios-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.card-titulo {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 1.25rem 0;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #f3f4f6;
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.info-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.info-valor {
  font-weight: 600;
  color: #1f2937;
  font-size: 1rem;
  margin: 0;
}

/* Descripción */
.descripcion-texto {
  color: #4b5563;
  line-height: 1.7;
  margin: 0;
  white-space: pre-wrap;
  font-size: 0.9375rem;
}

/* Técnica */
.tecnica-card {
  background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
}

.tecnica-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
}

.tecnica-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.codigo-font {
  font-family: 'Courier New', monospace;
  background: white;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  display: inline-block;
  border: 1px solid #e5e7eb;
}

.url-link {
  color: #667eea;
  font-weight: 600;
  word-break: break-all;
  text-decoration: none;
  transition: all 0.2s ease;
}

.url-link:hover {
  color: #764ba2;
  text-decoration: underline;
}

/* Comentarios */
.comentarios-lista {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.comentario-item {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1rem;
  transition: all 0.2s ease;
}

.comentario-item:hover {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.comentario-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.comentario-usuario {
  font-weight: 700;
  color: #1f2937;
  font-size: 0.875rem;
  margin: 0;
}

.comentario-fecha {
  font-size: 0.75rem;
  color: #6b7280;
  margin: 0;
}

.comentario-texto {
  color: #4b5563;
  font-size: 0.9375rem;
  margin: 0;
  line-height: 1.6;
}

.sin-comentarios {
  background: #f9fafb;
  border-radius: 12px;
  padding: 3rem 2rem;
  text-align: center;
  margin-bottom: 1.5rem;
  border: 2px dashed #e5e7eb;
}

.sin-comentarios-texto {
  color: #9ca3af;
  font-size: 0.875rem;
  margin: 0;
}

/* Agregar Comentario */
.agregar-comentario {
  display: flex;
  gap: 0.75rem;
}

.comentario-input {
  flex: 1;
  padding: 0.875rem 1.25rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.9375rem;
  transition: all 0.3s ease;
}

.comentario-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.comentario-btn {
  padding: 0.875rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.comentario-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.comentario-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Footer */
.acciones-footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 1rem;
  border-top: 2px solid #f3f4f6;
}

.btn-cerrar {
  padding: 0.875rem 2rem;
  background: white;
  color: #6b7280;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cerrar:hover {
  background: #f9fafb;
  border-color: #d1d5db;
  color: #374151;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Responsive */
@media (max-width: 768px) {
  .detalle-wrapper {
    padding: 1rem;
  }

  .detalle-header {
    padding: 1.5rem;
  }

  .header-top {
    flex-direction: column;
  }

  .titulo-incidente {
    font-size: 1.5rem;
  }

  .info-grid,
  .tecnica-grid {
    grid-template-columns: 1fr;
  }

  .agregar-comentario {
    flex-direction: column;
  }

  .comentario-btn {
    width: 100%;
  }
}
</style>