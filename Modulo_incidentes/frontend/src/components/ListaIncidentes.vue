<template>
  <div class="lista-container">
    <!-- Filtros -->
    <div class="filtros-panel">
      <div class="filtros-header">
        <h2 class="filtros-title">Filtros de Búsqueda</h2>
      </div>

      <div class="filtros-grid">
        <div class="filtro-item">
          <label class="filtro-label">Búsqueda</label>
          <input
            v-model="filtros.busqueda"
            type="text"
            placeholder="Buscar incidentes..."
            class="filtro-input"
            @input="cargarIncidentes"
          />
        </div>

        <div class="filtro-item">
          <label class="filtro-label">Estado</label>
          <select
            v-model="filtros.estado"
            class="filtro-select"
            @change="cargarIncidentes"
          >
            <option value="">Todos los estados</option>
            <option v-for="estado in estados" :key="estado.id_estado" :value="estado.id_estado">
              {{ estado.nombre }}
            </option>
          </select>
        </div>

        <div class="filtro-item">
          <label class="filtro-label">Severidad</label>
          <select
            v-model="filtros.severidad"
            class="filtro-select"
            @change="cargarIncidentes"
          >
            <option value="">Todas las severidades</option>
            <option v-for="sev in severidades" :key="sev.id_severidad" :value="sev.id_severidad">
              {{ sev.nombre }}
            </option>
          </select>
        </div>

        <div class="filtro-item">
          <label class="filtro-label">Categoría</label>
          <select
            v-model="filtros.categoria"
            class="filtro-select"
            @change="cargarIncidentes"
          >
            <option value="">Todas las categorías</option>
            <option v-for="cat in categorias" :key="cat.id_categoria" :value="cat.id_categoria">
              {{ cat.nombre }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <Loading v-if="loading" message="Cargando incidentes..." />

    <!-- Error -->
    <div v-else-if="error" class="error-container">
      <p class="error-text">{{ error }}</p>
      <button @click="cargarIncidentes" class="btn-reintentar">
        Reintentar
      </button>
    </div>

    <!-- Tabla -->
    <div v-else-if="incidentes && incidentes.length > 0" class="tabla-container">
      <div class="tabla-header">
        <div class="tabla-info">
          <h3 class="tabla-title">Lista de Incidentes</h3>
          <span class="tabla-count">{{ incidentes.length }} incidentes</span>
        </div>
      </div>

      <div class="tabla-wrapper">
        <table class="tabla-incidentes">
          <thead>
            <tr>
              <th>Código</th>
              <th>Título</th>
              <th>Categoría</th>
              <th>Severidad</th>
              <th>Estado</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="incidente in incidentes" :key="incidente.id_incidente" class="tabla-row">
              <td class="td-codigo">
                <span class="badge-codigo">{{ incidente.codigo_incidente }}</span>
              </td>
              <td class="td-titulo">
                <p class="titulo-text">{{ incidente.titulo }}</p>
              </td>
              <td>
                <span 
                  class="badge-custom" 
                  :style="{ 
                    backgroundColor: incidente.categoria_color ? incidente.categoria_color + '20' : '#e5e7eb', 
                    color: incidente.categoria_color || '#6b7280',
                    borderColor: incidente.categoria_color || '#d1d5db'
                  }"
                >
                  {{ incidente.categoria_nombre || 'Sin categoría' }}
                </span>
              </td>
              <td>
                <span 
                  class="badge-custom" 
                  :style="{ 
                    backgroundColor: incidente.severidad_color ? incidente.severidad_color + '20' : '#e5e7eb', 
                    color: incidente.severidad_color || '#6b7280',
                    borderColor: incidente.severidad_color || '#d1d5db'
                  }"
                >
                  {{ incidente.severidad_nombre || 'Sin severidad' }}
                </span>
              </td>
              <td>
                <span 
                  class="badge-estado" 
                  :style="{ 
                    backgroundColor: incidente.estado_color ? incidente.estado_color + '20' : '#e5e7eb', 
                    color: incidente.estado_color || '#6b7280',
                    borderColor: incidente.estado_color || '#d1d5db'
                  }"
                >
                  <span class="estado-dot" :style="{ backgroundColor: incidente.estado_color || '#6b7280' }"></span>
                  {{ incidente.estado_nombre || 'Sin estado' }}
                </span>
              </td>
              <td class="td-fecha">
                {{ formatFecha(incidente.created_at) }}
              </td>
              <td>
                <button
                  @click="$emit('ver-detalle', incidente.id_incidente)"
                  class="btn-ver-detalle"
                >
                  Ver Detalle
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div v-if="pagination.totalPages > 1" class="paginacion">
        <div class="paginacion-info">
          Mostrando {{ (pagination.page - 1) * pagination.limit + 1 }} a 
          {{ Math.min(pagination.page * pagination.limit, pagination.total) }} de 
          {{ pagination.total }} incidentes
        </div>
        <div class="paginacion-botones">
          <button
            @click="cambiarPagina(pagination.page - 1)"
            :disabled="pagination.page === 1"
            class="btn-paginacion"
          >
            Anterior
          </button>
          <span class="pagina-actual">Página {{ pagination.page }} de {{ pagination.totalPages }}</span>
          <button
            @click="cambiarPagina(pagination.page + 1)"
            :disabled="pagination.page === pagination.totalPages"
            class="btn-paginacion"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>

    <!-- Sin resultados -->
    <div v-else class="sin-resultados">
      <p class="sin-resultados-emoji">📋</p>
      <p class="sin-resultados-text">No se encontraron incidentes</p>
      <p class="sin-resultados-desc">Intenta ajustar los filtros o crear un nuevo incidente</p>
      <button @click="cargarIncidentes" class="btn-recargar">
        Recargar
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import incidentesAPI from '@/services/incidentesAPI';
import Loading from '@/components/common/Loading.vue';

defineEmits(['ver-detalle']);

const incidentes = ref([]);
const categorias = ref([]);
const severidades = ref([]);
const estados = ref([]);
const loading = ref(false);
const error = ref(null);

const filtros = ref({
  busqueda: '',
  estado: '',
  severidad: '',
  categoria: ''
});

const pagination = ref({
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0
});

const cargarIncidentes = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    console.log('🔍 Cargando incidentes...', filtros.value);
    
    const response = await incidentesAPI.getAll({
      ...filtros.value,
      page: pagination.value.page,
      limit: pagination.value.limit
    });
    
    console.log('✅ Respuesta del backend:', response);
    
    if (response.success) {
      incidentes.value = response.data || [];
      pagination.value = response.pagination || {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
      };
      console.log('✅ Incidentes cargados:', incidentes.value.length);
    } else {
      throw new Error(response.message || 'Error al cargar incidentes');
    }
    
  } catch (err) {
    console.error('❌ Error al cargar incidentes:', err);
    error.value = err.response?.data?.message || err.message || 'Error al cargar incidentes';
    incidentes.value = [];
  } finally {
    loading.value = false;
  }
};

const cambiarPagina = (page) => {
  pagination.value.page = page;
  cargarIncidentes();
};

const formatFecha = (fecha) => {
  if (!fecha) return 'N/A';
  try {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return 'Fecha inválida';
  }
};

onMounted(async () => {
  try {
    console.log('🚀 Cargando catálogos...');
    
    const [catRes, sevRes, estRes] = await Promise.all([
      incidentesAPI.getCategorias(),
      incidentesAPI.getSeveridades(),
      incidentesAPI.getEstados()
    ]);
    
    categorias.value = catRes.data || [];
    severidades.value = sevRes.data || [];
    estados.value = estRes.data || [];
    
    console.log('✅ Catálogos cargados');
    console.log('   - Categorías:', categorias.value.length);
    console.log('   - Severidades:', severidades.value.length);
    console.log('   - Estados:', estados.value.length);
    
  } catch (err) {
    console.error('❌ Error al cargar catálogos:', err);
  }
  
  await cargarIncidentes();
});

defineExpose({ cargarIncidentes });
</script>

<style scoped>
.lista-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* Panel de Filtros */
.filtros-panel {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 1.5rem;
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.filtros-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
}

.filtros-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.filtros-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.25rem;
}

.filtro-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filtro-label {
  font-weight: 600;
  font-size: 0.875rem;
  color: #4b5563;
}

.filtro-input,
.filtro-select {
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.875rem;
  transition: all 0.3s ease;
  background: white;
}

.filtro-input:focus,
.filtro-select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

/* Error */
.error-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 4rem 2rem;
  text-align: center;
}

.error-text {
  color: #dc2626;
  font-weight: 600;
  font-size: 1.125rem;
  margin: 0 0 1.5rem 0;
}

.btn-reintentar {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-reintentar:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* Tabla */
.tabla-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.tabla-header {
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.tabla-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tabla-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.tabla-count {
  font-size: 0.875rem;
  opacity: 0.9;
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 50px;
  font-weight: 600;
}

.tabla-wrapper {
  overflow-x: auto;
}

.tabla-incidentes {
  width: 100%;
  border-collapse: collapse;
}

.tabla-incidentes thead {
  background: #f9fafb;
}

.tabla-incidentes th {
  padding: 1rem 1.5rem;
  text-align: left;
  font-weight: 700;
  font-size: 0.875rem;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.tabla-row {
  border-bottom: 1px solid #f3f4f6;
  transition: all 0.2s ease;
}

.tabla-row:hover {
  background: #f9fafb;
}

.tabla-incidentes td {
  padding: 1.25rem 1.5rem;
}

.td-codigo {
  font-weight: 700;
}

.badge-codigo {
  display: inline-block;
  padding: 0.375rem 0.875rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  font-size: 0.875rem;
  font-family: 'Courier New', monospace;
  font-weight: 700;
}

.titulo-text {
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.badge-custom,
.badge-estado {
  display: inline-block;
  padding: 0.375rem 0.875rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1px solid;
}

.badge-estado {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.estado-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.td-fecha {
  color: #6b7280;
  font-size: 0.875rem;
}

.btn-ver-detalle {
  padding: 0.625rem 1.25rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-ver-detalle:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* Paginación */
.paginacion {
  padding: 1.5rem 2rem;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f9fafb;
}

.paginacion-info {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 600;
}

.paginacion-botones {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.pagina-actual {
  font-size: 0.875rem;
  font-weight: 600;
  color: #667eea;
  padding: 0.5rem 1rem;
  background: white;
  border-radius: 8px;
  border: 2px solid #667eea;
}

.btn-paginacion {
  padding: 0.625rem 1.25rem;
  background: white;
  color: #667eea;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-paginacion:hover:not(:disabled) {
  border-color: #667eea;
  background: #667eea;
  color: white;
  transform: translateY(-2px);
}

.btn-paginacion:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Sin resultados */
.sin-resultados {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 4rem 2rem;
  text-align: center;
  color: #9ca3af;
}

.sin-resultados-emoji {
  font-size: 4rem;
  margin: 0 0 1rem 0;
}

.sin-resultados-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 0.5rem 0;
}

.sin-resultados-desc {
  font-size: 0.875rem;
  color: #9ca3af;
  margin: 0 0 1.5rem 0;
}

.btn-recargar {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-recargar:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Responsive */
@media (max-width: 768px) {
  .lista-container {
    padding: 1rem;
  }
  
  .filtros-grid {
    grid-template-columns: 1fr;
  }
  
  .tabla-incidentes {
    font-size: 0.875rem;
  }
  
  .tabla-incidentes th,
  .tabla-incidentes td {
    padding: 0.75rem 0.5rem;
  }
  
  .paginacion {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>