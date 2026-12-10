
import api from './api';

const authService = {

    // async obtenerCsrf() {
    //     return await api.get('/auth/csrf');
    // },

    async obtenerCsrf() {
        try {
            console.log('Solicitando CSRF...');

            const response = await api.get('/auth/csrf');

            console.log('Respuesta CSRF:', response.status);
            console.log('Datos CSRF:', response.data);
            console.log('Cookies:', document.cookie);

            return response.data;

        } catch (error) {
            console.error('ERROR CSRF:', error);
            console.error('URL:', error.config?.url);
            console.error('Base URL:', error.config?.baseURL);
            console.error('Estado HTTP:', error.response?.status);
            console.error('Respuesta:', error.response?.data);

            throw error;
        }
    },

    async login(username, password) {

        await this.obtenerCsrf();

        const params = new URLSearchParams();

        params.append('username', username);
        params.append('password', password);

        await api.post('/login', params, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        await this.obtenerCsrf();

        return await this.obtenerUsuario();
    },

    async obtenerUsuario() {
        const response = await api.get('/auth/me');
        return response.data;
    },

    async logout() {

        // Obtener un token CSRF válido
        await this.obtenerCsrf();

        // Spring Security invalida la sesión
        await api.post('/logout');

        return true;
    }

};

export default authService;
