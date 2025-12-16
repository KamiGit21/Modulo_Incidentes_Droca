<template>
  <div class="loading-container" :class="fullscreen ? 'fullscreen' : 'inline'">
    <div class="loading-content">
      <div class="loading-spinner-wrapper">
        <div class="loading-spinner"></div>
        <div class="loading-pulse"></div>
      </div>
      <p v-if="message" class="loading-message">{{ message }}</p>
      <div class="loading-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: String,
    default: 'Cargando...'
  },
  fullscreen: {
    type: Boolean,
    default: false
  }
});
</script>

<style scoped>
.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-container.fullscreen {
  min-height: 100vh;
  background: rgba(249, 250, 251, 0.95);
  backdrop-filter: blur(5px);
}

.loading-container.inline {
  padding: 4rem 0;
}

.loading-content {
  text-align: center;
  animation: fadeIn 0.3s ease-out;
}

.loading-spinner-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 1.5rem;
}

.loading-spinner {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 5px solid rgba(102, 126, 234, 0.1);
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-pulse {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 5px solid rgba(102, 126, 234, 0.3);
  border-radius: 50%;
  animation: pulse 1.5s ease-in-out infinite;
}

.loading-message {
  color: #4b5563;
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.loading-dots {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  background: #667eea;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}

.loading-dots span:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dots span:nth-child(2) {
  animation-delay: -0.16s;
}

/* Animaciones */
@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.3;
  }
  50% {
    transform: scale(1.1);
    opacity: 0;
  }
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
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
</style>