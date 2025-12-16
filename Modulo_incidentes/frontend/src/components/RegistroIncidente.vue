<template>
  <div class="registro-container">
    <!-- Header -->
    <div class="registro-header">
      <div class="header-content">
        <h3 class="header-titulo">Registrar Nuevo Incidente</h3>
        <p class="header-subtitulo">Completa la información del incidente</p>
      </div>
    </div>

    <AlertMessage
      v-if="error"
      type="error"
      :message="error"
      @close="error = null"
      class="alert-mensaje"
    />

    <form @submit.prevent="handleSubmit" class="registro-form">
      <!-- Información Básica -->
      <div class="seccion-card">
        <div class="seccion-header">
          <h4 class="seccion-titulo">Información Básica</h4>
          <span class="badge-requerido">Campos obligatorios *</span>
        </div>

        <div class="form-grid">
          <!-- Título -->
          <div class="form-group span-full">
            <label class="form-label">Título del Incidente *</label>
            <input
              v-model="form.titulo"
              type="text"
              required
              class="form-input"
              placeholder="Ej: Acceso no autorizado al sistema"
            />
          </div>

          <!-- Categoría -->
          <div class="form-group">
            <label class="form-label">Categoría *</label>
            <select v-model="form.id_categoria" required class="form-select">
              <option value="">Seleccionar categoría</option>
              <option v-for="cat in categorias" :key="cat.id_categoria" :value="cat.id_categoria">
                {{ cat.nombre }}
              </option>
            </select>
          </div>

          <!-- Severidad -->
          <div class="form-group">
            <label class="form-label">Severidad *</label>
            <select v-model="form.id_severidad" required class="form-select">
              <option value="">Seleccionar severidad</option>
              <option v-for="sev in severidades" :key="sev.id_severidad" :value="sev.id_severidad">
                {{ sev.nombre }} (Nivel {{ sev.nivel }})
              </option>
            </select>
          </div>

          <!-- Fecha de Ocurrencia -->
          <div class="form-group">
            <label class="form-label">Fecha de Ocurrencia *</label>
            <input
              v-model="form.fecha_ocurrencia"
              type="datetime-local"
              required
              class="form-input"
            />
          </div>

          <!-- Usuario Afectado -->
          <div class="form-group">
            <label class="form-label">Usuario Afectado</label>
            <input
              v-model="form.usuario_afectado"
              type="text"
              class="form-input"
              placeholder="Nombre de usuario"
            />
          </div>

          <!-- Descripción -->
          <div class="form-group span-full">
            <label class="form-label">Descripción *</label>
            <textarea
              v-model="form.descripcion"
              required
              rows="4"
              class="form-textarea"
              placeholder="Describe el incidente en detalle..."
            ></textarea>
          </div>
        </div>
      </div>

      <!-- Información Técnica -->
      <div class="seccion-card">
        <div class="seccion-header">
          <h4 class="seccion-titulo">Información Técnica</h4>
          <span class="badge-opcional">Opcional</span>
        </div>

        <div class="form-grid">
          <!-- Sistema Afectado -->
          <div class="form-group">
            <label class="form-label">Sistema Afectado</label>
            <input
              v-model="form.sistema_afectado"
              type="text"
              class="form-input"
              placeholder="Ej: Sistema de Nómina"
            />
          </div>

          <!-- URL del Incidente -->
          <div class="form-group">
            <label class="form-label">URL donde ocurrió</label>
            <input
              v-model="form.url_incidente"
              type="url"
              class="form-input"
              placeholder="https://..."
            />
          </div>

          <!-- IP de Origen -->
          <div class="form-group">
            <label class="form-label">IP de Origen</label>
            <input
              v-model="form.ip_origen"
              type="text"
              class="form-input"
              placeholder="192.168.1.1"
            />
          </div>

          <!-- Navegador -->
          <div class="form-group">
            <label class="form-label">Navegador</label>
            <input
              v-model="form.navegador"
              type="text"
              class="form-input"
              placeholder="Chrome, Firefox, etc."
            />
          </div>
        </div>
      </div>

      <!-- Botones -->
      <div class="form-footer">
        <button type="button" @click="$emit('cancelar')" class="btn-secundario">
          Cancelar
        </button>
        <button type="submit" :disabled="loading" class="btn-primario">
          <span v-if="loading" class="spinner"></span>
          <span>{{ loading ? 'Guardando...' : 'Registrar Incidente' }}</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import incidentesAPI from '@/services/incidentesAPI';
import AlertMessage from '@/components/common/AlertMessage.vue';

const emit = defineEmits(['incidente-creado', 'cancelar']);

const form = ref({
  titulo: '',
  descripcion: '',
  id_categoria: '',
  id_severidad: '',
  fecha_ocurrencia: new Date().toISOString().slice(0, 16),
  usuario_afectado: '',
  ip_origen: '',
  navegador: '',
  sistema_operativo: '',
  sistema_afectado: '',
  url_incidente: ''
});

const categorias = ref([]);
const severidades = ref([]);
const loading = ref(false);
const error = ref(null);

onMounted(async () => {
  try {
    const [catRes, sevRes] = await Promise.all([
      incidentesAPI.getCategorias(),
      incidentesAPI.getSeveridades()
    ]);
    
    categorias.value = catRes.data;
    severidades.value = sevRes.data;
  } catch (err) {
    error.value = 'Error al cargar catálogos: ' + err.message;
  }
});

const handleSubmit = async () => {
  loading.value = true;
  error.value = null;

  try {
    await incidentesAPI.create(form.value);
    alert('Incidente registrado exitosamente');
    emit('incidente-creado');
  } catch (err) {
    error.value = err.response?.data?.message || 'Error al registrar incidente';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.registro-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem;
}

/* Header */
.registro-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 2rem;
  color: white;
  margin-bottom: 2rem;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3);
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.header-titulo {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
}

.header-subtitulo {
  font-size: 0.9375rem;
  opacity: 0.9;
  margin: 0;
}

/* Alert */
.alert-mensaje {
  margin-bottom: 2rem;
}

/* Formulario */
.registro-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Secciones */
.seccion-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.seccion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
}

.seccion-titulo {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
}

.badge-requerido,
.badge-opcional {
  padding: 0.375rem 0.875rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge-requerido {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #991b1b;
}

.badge-opcional {
  background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
  color: #1e40af;
}

/* Form Grid */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.span-full {
  grid-column: 1 / -1;
}

/* Labels */
.form-label {
  font-weight: 600;
  font-size: 0.875rem;
  color: #374151;
}

/* Inputs */
.form-input,
.form-select,
.form-textarea {
  padding: 0.875rem 1.25rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 0.9375rem;
  transition: all 0.3s ease;
  font-family: inherit;
  background: white;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
  line-height: 1.6;
}

/* Footer */
.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 2px solid #f3f4f6;
}

/* Botones */
.btn-secundario,
.btn-primario {
  padding: 0.875rem 2rem;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: all 0.3s ease;
  border: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-secundario {
  background: white;
  color: #6b7280;
  border: 2px solid #e5e7eb;
}

.btn-secundario:hover {
  background: #f9fafb;
  border-color: #d1d5db;
  color: #374151;
}

.btn-primario {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  min-width: 200px;
  justify-content: center;
}

.btn-primario:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-primario:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Spinner */
.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Responsive */
@media (max-width: 768px) {
  .registro-container {
    padding: 1rem;
  }

  .registro-header {
    padding: 1.5rem;
  }

  .header-titulo {
    font-size: 1.5rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-footer {
    flex-direction: column;
  }

  .btn-secundario,
  .btn-primario {
    width: 100%;
    justify-content: center;
  }

  .seccion-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
}
</style>