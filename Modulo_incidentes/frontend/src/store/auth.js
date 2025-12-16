import { defineStore } from 'pinia';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: {
      user_id: 1,
      username: 'kami.jimenez',
      nombre_completo: 'Kamila Jiménez',
      correo: 'test@osi.com',
      is_osi: true
    },
    token: 'test-token-development',
    isAuthenticated: true,
    isOSI: true
  }),

  actions: {
    async initFromPHPToken(phpToken) {
      try {
        const response = await axios.post(`${API_URL}/auth/verify-php-token`, {
          token: phpToken
        });
        
        if (response.data.success) {
          this.token = response.data.data.token;
          this.user = response.data.data.user;
          this.isAuthenticated = true;
          this.isOSI = response.data.data.user.is_osi;
          
          localStorage.setItem('token', this.token);
          localStorage.setItem('user', JSON.stringify(this.user));
          
          return true;
        }
        
        return false;
      } catch (error) {
        console.error('Error al verificar token PHP:', error);
        return false;
      }
    },

    restoreSession() {
      // Ya está autenticado por defecto en desarrollo
      console.log('✅ Sesión de desarrollo activa');
    },

    logout() {
      this.user = null;
      this.token = null;
      this.isAuthenticated = false;
      this.isOSI = false;
      
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  }
});