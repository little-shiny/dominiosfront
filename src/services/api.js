import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json'
    }
});

function leerCookie(nombre) {
    const cookies = document.cookie.split(';');

    for (const cookie of cookies) {
        const [clave, ...valor] = cookie.trim().split('=');

        if (clave === nombre) {
            return decodeURIComponent(valor.join('='));
        }
    }

    return null;
}

api.interceptors.request.use(config => {
    const metodosProtegidos = ['post', 'put', 'patch', 'delete'];

    if (metodosProtegidos.includes(config.method?.toLowerCase())) {
        const csrf = leerCookie('XSRF-TOKEN');

        if (csrf) {
            config.headers['X-XSRF-TOKEN'] = csrf;
        }
    }

    return config;
});

export default api;