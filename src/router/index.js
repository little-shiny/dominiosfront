import { createRouter, createWebHistory } from 'vue-router';

import { useAuthStore } from '../stores/authStore';

import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import ClientesView from '../views/ClientesView.vue';
import DominiosView from '../views/DominiosView.vue';

const routes = [

    {
        path: '/login',
        component: LoginView,
        meta: {
            requiresGuest: false
        }
    },

    {
        path: '/',
        component: () => import('../layouts/AdminLayout.vue'),
        meta: {
            requiresAuth: false
        },
        children: [

            {
                path: '',
                component: DashboardView
            },

            {
                path: 'clientes',
                component: ClientesView
            },

            {
                path: 'dominios',
                component: DominiosView
            },

        ]
    }

];

const router = createRouter({
    history: createWebHistory(),
    routes
});

router.beforeEach(async (to) => {

    const authStore = useAuthStore();

    if (!authStore.autenticado) {
        await authStore.comprobarSesion();
    }

    if (to.meta.requiresAuth && !authStore.autenticado) {
        return '/login';
    }

    if (to.meta.requiresGuest && authStore.autenticado) {
        return '/';
    }

});

export default router;