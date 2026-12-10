import { defineStore } from 'pinia';
import { ref } from 'vue';

import authService from '../services/authService';

export const useAuthStore = defineStore('auth', () => {

    const usuario = ref(null);
    const autenticado = ref(false);
    const cargando = ref(false);



    async function login(username, password) {

        cargando.value = true;

        try {

            usuario.value = await authService.login(username, password);
            autenticado.value = true;

            return true;

        } catch (error) {

            usuario.value = null;
            autenticado.value = false;

            throw error;

        } finally {

            cargando.value = false;
        }
    }

    async function comprobarSesion() {

        cargando.value = true;

        try {

            usuario.value = await authService.obtenerUsuario();
            autenticado.value = true;

            return true;

        } catch (error) {

            usuario.value = null;
            autenticado.value = false;

            return false;

        } finally {

            cargando.value = false;
        }
    }


    async function logout() {

        cargando.value = true;

        try {

            await authService.logout();

            usuario.value = null;
            autenticado.value = false;

            return true;

        } finally {

            cargando.value = false;
        }
    }


    return {
        usuario,
        autenticado,
        cargando,
        login,
        comprobarSesion,
        logout
    };


});