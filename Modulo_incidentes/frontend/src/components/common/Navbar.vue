<template>
  <nav class="navbar">
    <div class="navbar-container">
      <!-- Logo y título -->
      <div class="navbar-brand">
        <div class="navbar-logo">
          <span class="logo-icon">🛡️</span>
        </div>
        <div class="navbar-title">
          <h1>Gestión de Incidentes</h1>
          <p class="navbar-subtitle">Sistema OSI - DRoca Inmobiliaria</p>
        </div>
      </div>
      
      <!-- Usuario y acciones -->
      <div class="navbar-actions">
        <!-- Badge OSI -->
        <div class="badge-osi">
          <span class="badge-icon">🔒</span>
          <span class="badge-text">OSI</span>
        </div>
        
        <!-- Info del usuario -->
        <div class="user-info">
          <div class="user-avatar">
            {{ userInitials }}
          </div>
          <div class="user-details">
            <p class="user-name">{{ authStore.user?.nombre_completo || authStore.user?.username }}</p>
            <p class="user-role">Oficial de Seguridad</p>
          </div>
        </div>
        
        <!-- Botón de cerrar sesión -->
        <button @click="logout" class="btn-logout" title="Cerrar sesión">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>Salir</span>
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '@/store/auth';

const authStore = useAuthStore();

const userInitials = computed(() => {
  const nombre = authStore.user?.nombre_completo || authStore.user?.username || 'U';
  return nombre
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
});

const logout = () => {
  if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
    authStore.logout();
    window.close();
  }
};
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
  z-index: 1000;
}

.navbar-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0.75rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
}

/* Logo y título */
.navbar-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.navbar-logo {
  width: 50px;
  height: 50px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}

.logo-icon {
  font-size: 2rem;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.navbar-title h1 {
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
}

.navbar-subtitle {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.875rem;
  margin: 0.25rem 0 0 0;
}

/* Acciones */
.navbar-actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

/* Badge OSI */
.badge-osi {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.95);
  padding: 0.5rem 1rem;
  border-radius: 50px;
  font-weight: 600;
  font-size: 0.875rem;
  color: #667eea;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  animation: pulse 2s ease-in-out infinite;
}

.badge-icon {
  font-size: 1.125rem;
}

/* Usuario */
.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: rgba(255, 255, 255, 0.15);
  padding: 0.5rem 1rem;
  border-radius: 50px;
  backdrop-filter: blur(10px);
}

.user-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.875rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.user-details {
  line-height: 1.3;
}

.user-name {
  color: white;
  font-weight: 600;
  font-size: 0.875rem;
  margin: 0;
}

.user-role {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.75rem;
  margin: 0;
}

/* Botón logout */
.btn-logout {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 0.625rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.btn-logout:hover {
  background: rgba(220, 38, 38, 1);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

/* Animaciones */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.9;
    transform: scale(1.02);
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .navbar-subtitle {
    display: none;
  }
  
  .user-details {
    display: none;
  }
}

@media (max-width: 768px) {
  .navbar-container {
    padding: 0.5rem 1rem;
    gap: 1rem;
  }
  
  .navbar-title h1 {
    font-size: 1.125rem;
  }
  
  .badge-osi {
    padding: 0.375rem 0.75rem;
  }
  
  .btn-logout span {
    display: none;
  }
  
  .navbar-actions {
    gap: 0.75rem;
  }
}
</style>