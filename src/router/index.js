import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore } from '@/stores/authStore'

import AppLayout from '@/layouts/AppLayout.vue'

import LoginView from '@/views/LoginView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ClientesView from '@/views/ClientesView.vue'
import DominiosView from '@/views/DominiosView.vue'
import ClienteFormView from '@/views/ClienteFormView.vue'
import DominioFormView from '@/views/DominioFormView.vue'
import DominioDetalleView from '@/views/DominioDetalleView.vue'
import FacturacionesView from '@/views/FacturacionesView.vue'
import RenovacionesView from '@/views/RenovacionesView.vue'
import RespuestaRenovacionView from '@/views/RespuestaRenovacionView.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: {
      requiresAuth: false,
      requiresGuest: true,
    },
  },

  {
    path: '/',
    component: AppLayout,
    meta: {
      requiresAuth: true,
    },
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: DashboardView,
      },
      {
        path: 'clientes',
        name: 'Clientes',
        component: ClientesView,
      },
      {
        path: 'clientes/nuevo',
        name: 'ClienteNuevo',
        component: ClienteFormView,
      },
      {
        path: 'clientes/:id/editar',
        name: 'ClienteEditar',
        component: ClienteFormView,
        props: true,
      },
      {
        path: 'dominios',
        name: 'Dominios',
        component: DominiosView,
      },
      {
        path: 'dominios/nuevo',
        name: 'DominioNuevo',
        component: DominioFormView,
      },
      {
        path: 'dominios/:id',
        name: 'DominioDetalle',
        component: DominioDetalleView,
        props: true,
      },
      {
        path: 'dominios/:id/editar',
        name: 'DominioEditar',
        component: DominioFormView,
        props: true,
      },
      {
        path: 'facturaciones',
        name: 'Facturaciones',
        component: FacturacionesView,
      },
    ],
  },

  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (!auth.autenticado && !auth.usuario) {
    await auth.comprobarSesion()
  }

  if (to.meta.requiresAuth && !auth.autenticado) {
    return { name: 'Login' }
  }

  if (to.meta.requiresGuest && auth.autenticado) {
    return { name: 'Dashboard' }
  }
})

export default router
