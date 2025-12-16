<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay active">
      <div class="spinner"></div>
    </div>

    <div class="container-fluid">
      <!-- Header con gradiente -->
      <div class="header-gradient">
        <h2><i class="shield-icon">🛡️</i> Gestión de Incidentes de Seguridad</h2>
        <p class="mb-0">Panel de Monitoreo OSI - DRoca Inmobiliaria</p>
        <small>
          Usuario: <strong>{{ authStore.user?.nombre_completo || authStore.user?.username }}</strong> | 
          Fecha: <strong>{{ fechaActual }}</strong>
        </small>
      </div>

      <!-- Estadísticas Rápidas -->
      <div class="stats-grid">
        <div class="stats-card stats-total">
          <i class="fas">📊</i>
          <p>Total de Incidentes</p>
          <h3>{{ estadisticas.total }}</h3>
        </div>
        <div class="stats-card stats-criticos">
          <i class="fas">🔥</i>
          <p>Incidentes Críticos</p>
          <h3>{{ estadisticas.criticos }}</h3>
        </div>
        <div class="stats-card stats-pendientes">
          <i class="fas">⏳</i>
          <p>Pendientes</p>
          <h3>{{ estadisticas.pendientes }}</h3>
        </div>
        <div class="stats-card stats-resueltos">
          <i class="fas">✅</i>
          <p>Resueltos</p>
          <h3>{{ estadisticas.resueltos }}</h3>
        </div>
      </div>

      <!-- Botón de Nuevo Incidente -->
      <div class="action-bar">
        <button
          v-if="!showRegistroForm"
          @click="showRegistroForm = true"
          class="btn-nuevo-incidente"
        >
          <span class="btn-icon">➕</span>
          <span>Nuevo Incidente</span>
        </button>
        <button
          @click="recargarDatos"
          class="btn-refrescar"
          title="Refrescar datos"
        >
          <span class="btn-icon">🔄</span>
          <span>Refrescar</span>
        </button>
      </div>

      <!-- Formulario de Registro (si está visible) -->
      <transition name="slide-fade">
        <div v-if="showRegistroForm" class="form-container">
          <RegistroIncidente
            @incidente-creado="handleIncidenteCreado"
            @cancelar="showRegistroForm = false"
          />
        </div>
      </transition>

      <!-- Lista de Incidentes -->
      <div class="table-container">
        <ListaIncidentes
          ref="listaIncidentesRef"
          @ver-detalle="handleVerDetalle"
          @stats-updated="actualizarEstadisticas"
        />
      </div>

      <!-- Modal de Detalle -->
      <Modal
        v-model="showDetalleModal"
        title="Detalle del Incidente"
        size="xl"
      >
        <DetalleIncidente
          v-if="incidenteSeleccionado"
          :incidente-id="incidenteSeleccionado"
          @cerrar="closeDetalle"
          @incidente-actualizado="handleIncidenteActualizado"
        />
      </Modal>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useAuthStore } from '@/store/auth';
import RegistroIncidente from '@/components/RegistroIncidente.vue';
import ListaIncidentes from '@/components/ListaIncidentes.vue';
import DetalleIncidente from '@/components/DetalleIncidente.vue';
import Modal from '@/components/common/Modal.vue';

const authStore = useAuthStore();

const showRegistroForm = ref(false);
const showDetalleModal = ref(false);
const incidenteSeleccionado = ref(null);
const listaIncidentesRef = ref(null);
const loading = ref(false);

const estadisticas = ref({
  total: 0,
  criticos: 0,
  pendientes: 0,
  resueltos: 0
});

const fechaActual = computed(() => {
  return new Date().toLocaleDateString('es-BO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
});

const handleIncidenteCreado = () => {
  showRegistroForm.value = false;
  recargarDatos();
};

const handleVerDetalle = (idIncidente) => {
  incidenteSeleccionado.value = idIncidente;
  showDetalleModal.value = true;
};

const closeDetalle = () => {
  showDetalleModal.value = false;
  incidenteSeleccionado.value = null;
};

const handleIncidenteActualizado = () => {
  recargarDatos();
};

const recargarDatos = () => {
  if (listaIncidentesRef.value) {
    listaIncidentesRef.value.cargarIncidentes();
  }
};

const actualizarEstadisticas = (stats) => {
  estadisticas.value = stats;
};

onMounted(() => {
  console.log('✅ Vista de Incidentes montada');
});
</script>

<style scoped>
/* ========================================
   VARIABLES Y BASE
   ======================================== */
.container-fluid {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

/* ========================================
   HEADER CON GRADIENTE
   ======================================== */
.header-gradient {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2.5rem 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  text-align: center;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
  animation: slideDown 0.5s ease-out;
}

.header-gradient h2 {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.header-gradient .shield-icon {
  font-size: 3rem;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.2));
}

.header-gradient p {
  font-size: 1.1rem;
  opacity: 0.95;
  margin-bottom: 0.5rem;
}

.header-gradient small {
  font-size: 0.9rem;
  opacity: 0.9;
}

.header-gradient small strong {
  font-weight: 600;
}

/* ========================================
   ESTADÍSTICAS
   ======================================== */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stats-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  text-align: center;
  transition: all 0.3s ease;
  animation: fadeInUp 0.5s ease-out;
  animation-fill-mode: both;
}

.stats-card:nth-child(1) { animation-delay: 0.1s; }
.stats-card:nth-child(2) { animation-delay: 0.2s; }
.stats-card:nth-child(3) { animation-delay: 0.3s; }
.stats-card:nth-child(4) { animation-delay: 0.4s; }

.stats-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.stats-card i {
  font-size: 3rem;
  margin-bottom: 1rem;
  display: block;
}

.stats-card p {
  color: #6b7280;
  margin: 0.5rem 0;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 600;
}

.stats-card h3 {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0.5rem 0 0 0;
}

/* Colores específicos por tipo de estadística */
.stats-total {
  border-top: 4px solid #667eea;
}

.stats-total h3 {
  color: #667eea;
}

.stats-criticos {
  border-top: 4px solid #ef4444;
}

.stats-criticos h3 {
  color: #ef4444;
}

.stats-pendientes {
  border-top: 4px solid #f59e0b;
}

.stats-pendientes h3 {
  color: #f59e0b;
}

.stats-resueltos {
  border-top: 4px solid #10b981;
}

.stats-resueltos h3 {
  color: #10b981;
}

/* ========================================
   BARRA DE ACCIONES
   ======================================== */
.action-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.btn-nuevo-incidente,
.btn-refrescar {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  font-size: 1rem;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-nuevo-incidente {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-nuevo-incidente:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-refrescar {
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
}

.btn-refrescar:hover {
  background: #667eea;
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
}

.btn-icon {
  font-size: 1.25rem;
}

/* ========================================
   CONTENEDORES
   ======================================== */
.form-container {
  margin-bottom: 2rem;
  animation: slideDown 0.4s ease-out;
}

.table-container {
  animation: fadeIn 0.6s ease-out;
}

/* ========================================
   LOADING OVERLAY
   ======================================== */
.loading-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  z-index: 9999;
  justify-content: center;
  align-items: center;
  backdrop-filter: blur(4px);
}

.loading-overlay.active {
  display: flex;
}

.spinner {
  width: 60px;
  height: 60px;
  border: 5px solid rgba(255, 255, 255, 0.3);
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

/* ========================================
   ANIMACIONES
   ======================================== */
@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Transición para el formulario */
.slide-fade-enter-active {
  transition: all 0.4s ease;
}

.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  transform: translateY(-20px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}

/* ========================================
   RESPONSIVE
   ======================================== */
@media (max-width: 768px) {
  .header-gradient h2 {
    font-size: 1.75rem;
  }
  
  .header-gradient .shield-icon {
    font-size: 2rem;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-card h3 {
    font-size: 2rem;
  }
  
  .action-bar {
    flex-direction: column;
  }
  
  .btn-nuevo-incidente,
  .btn-refrescar {
    width: 100%;
    justify-content: center;
  }
}
</style>