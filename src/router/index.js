import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import DashboardView from '@/views/DashboardView.vue'
import DominiosView from '@/views/DominiosView.vue'
import ClientesView from '@/views/ClientesView.vue'
import RenovacionesView from '@/views/RenovacionesView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
    },
    {
      path: '/dominios',
      name: 'dominios',
      component: DominiosView,
    },
    {
      path: '/clientes',
      name: 'clientes',
      component: ClientesView,
    },
    {
      path: '/renovaciones',
      name: 'renovaciones',
      component: RenovacionesView,
    },
  ],
})

export default router
