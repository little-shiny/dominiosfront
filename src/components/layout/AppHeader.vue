<script setup>
import { ref } from 'vue'
import { Menu, UserCircle, ChevronDown, LogOut } from 'lucide-vue-next'
import { useRouter } from 'vue-router';
import api from '@/services/api';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter()
const authStore = useAuthStore()

const mostrarMenuUsuario = ref(false)

const cerrarMenu = () => {
    mostrarMenuUsuario.value = false
}


const cerrarSesion = async () => {
    try {

        await authStore.logout();

        mostrarMenuUsuario.value = false;

        await router.replace('/login');

    } catch (error) {
        console.error('Error cerrando sesión:', error);
    }
};
</script>

<template>
    <header class="app-header">

        <button class="header-menu-button" type="button" aria-label="Mostrar u ocultar menú"
            @click="$emit('toggle-sidebar')">
            <Menu :size="22" />
        </button>

        <div class="header-right">
            <div class="header-user-container">

                <button class="header-user" type="button" @click="mostrarMenuUsuario = !mostrarMenuUsuario">
                    <UserCircle :size="22" />
                    <span>Administrador</span>
                    <ChevronDown :size="16" />
                </button>

                <div v-if="mostrarMenuUsuario" class="user-dropdown">
                    <button type="button" class="dropdown-item" @click="cerrarSesion">
                        <LogOut :size="17" />
                        <span>Cerrar sesión</span>
                    </button>
                </div>
            </div>
        </div>
    </header>
</template>
