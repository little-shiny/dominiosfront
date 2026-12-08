import api from './api';

const authService = {

    async obtenerCsrf() {
        await api.get('/auth/csrf');
    },

    async login(username, password) {

        // Obtener primero el token CSRF
        await this.obtenerCsrf();

        const params = new URLSearchParams();

        params.append('username', username);
        params.append('password', password);

        await api.post('/login', params, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        // Spring renueva el token al iniciar sesión
        await this.obtenerCsrf();

        return await this.obtenerUsuario();
    },

    async obtenerUsuario() {
        const response = await api.get('/auth/me');
        return response.data;
    },

    async logout() {

        await api.post('/logout');

        return true;
    }

};

export default authService;