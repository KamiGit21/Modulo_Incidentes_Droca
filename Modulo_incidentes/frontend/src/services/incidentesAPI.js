import axios from 'axios';

// ⚠️ URL HARDCODEADA - NO usar import.meta.env por ahora
const API_URL = 'http://localhost:3001/api';

console.log('🌐 API URL configurada:', API_URL);

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    console.log('📤 Haciendo petición a:', config.baseURL + config.url);
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('❌ Error en request interceptor:', error);
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas
api.interceptors.response.use(
  (response) => {
    console.log('✅ Respuesta recibida de:', response.config.url);
    console.log('   Datos:', response.data);
    return response;
  },
  (error) => {
    console.error('❌ Error en response:', error);
    console.error('   URL:', error.config?.url);
    console.error('   Status:', error.response?.status);
    console.error('   Data:', error.response?.data);
    
    if (error.response?.status === 401) {
      console.warn('⚠️ No autorizado (401)');
    }
    if (error.response?.status === 403) {
      console.warn('⚠️ Acceso denegado (403)');
    }
    return Promise.reject(error);
  }
);

export default {
  // Obtener todos los incidentes
  async getAll(params = {}) {
    console.log('🔍 Obteniendo incidentes con filtros:', params);
    const response = await api.get('/incidentes', { params });
    return response.data;
  },

  // Obtener un incidente por ID
  async getById(id) {
    console.log('🔍 Obteniendo incidente:', id);
    const response = await api.get(`/incidentes/${id}`);
    return response.data;
  },

  // Crear nuevo incidente
  async create(incidente) {
    console.log('➕ Creando incidente:', incidente);
    const response = await api.post('/incidentes', incidente);
    return response.data;
  },

  // Actualizar incidente
  async update(id, incidente) {
    console.log('✏️ Actualizando incidente:', id);
    const response = await api.put(`/incidentes/${id}`, incidente);
    return response.data;
  },

  // Eliminar incidente
  async delete(id) {
    console.log('🗑️ Eliminando incidente:', id);
    const response = await api.delete(`/incidentes/${id}`);
    return response.data;
  },

  // Cambiar estado
  async changeStatus(id, estado, comentario) {
    console.log('🔄 Cambiando estado del incidente:', id);
    const response = await api.patch(`/incidentes/${id}/estado`, {
      id_estado: estado,
      comentario
    });
    return response.data;
  },

  // Asignar a usuario
  async assignTo(id, username) {
    console.log('👤 Asignando incidente:', id, 'a:', username);
    const response = await api.patch(`/incidentes/${id}/asignar`, {
      usuario_asignado: username
    });
    return response.data;
  },

  // Agregar comentario
  async addComment(id, comentario, esInterno = false) {
    console.log('💬 Agregando comentario al incidente:', id);
    const response = await api.post(`/incidentes/${id}/comentarios`, {
      comentario,
      es_interno: esInterno
    });
    return response.data;
  },

  // Obtener categorías
  async getCategorias() {
    console.log('📂 Obteniendo categorías');
    const response = await api.get('/categorias');
    return response.data;
  },

  // Obtener estados
  async getEstados() {
    console.log('📊 Obteniendo estados');
    const response = await api.get('/estados');
    return response.data;
  },

  // Obtener severidades
  async getSeveridades() {
    console.log('⚠️ Obteniendo severidades');
    const response = await api.get('/severidades');
    return response.data;
  },

  // Obtener usuarios OSI
  async getUsuariosOSI() {
    console.log('👥 Obteniendo usuarios OSI');
    const response = await api.get('/auth/usuarios-osi');
    return response.data;
  },

  // Obtener estadísticas
  async getEstadisticas() {
    console.log('📈 Obteniendo estadísticas');
    const response = await api.get('/dashboard/estadisticas');
    return response.data;
  }
};