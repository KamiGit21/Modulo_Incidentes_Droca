import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    redirect: '/incidentes'
  },
  {
    path: '/incidentes',
    name: 'Incidentes',
    component: () => import('@/views/Incidentes.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// ⚠️ ROUTER SIN AUTENTICACIÓN - SOLO PARA DESARROLLO
router.beforeEach((to, from, next) => {
  next(); // Permitir acceso a todas las rutas
});

export default router;