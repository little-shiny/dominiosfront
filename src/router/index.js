import { createRouter, createWebHistory } from 'vue-router';

import { useAuthStore } from '../stores/authStore';

import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import ClientesView from '../views/ClientesView.vue';
import DominiosView from '../views/DominiosView.vue';
import AppLayout from '@/layouts/AppLayout.vue';

const routes = [

    {
        path: '/',
        component: AppLayout,
        redirect: '/login',
        
    },

    {
        path: '/login',
        name: 'Login',
        component: LoginView,
        meta: {
            requiresAuth: false
        }
    },

    {
        path: '/dashboard',
        name: 'Dashboard',
        component: DashboardView
    }

];

const router = createRouter({
    history: createWebHistory(),
    routes
});

router.beforeEach(async (to) => {

    const auth = useAuthStore()

    // Comprobar la sesión si todavía no conocemos su estado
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

export default router;