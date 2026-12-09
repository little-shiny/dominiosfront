import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,

    withCredentials: true,
    withXSRFToken: true,

    xsrfCookieName: 'XSRF-TOKEN',
    xsrfHeaderName: 'X-XSRF-TOKEN',

    headers: {
        'Content-Type': 'application/json'
    }
})

// Leer una cookie del navegador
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

// Añadir el token CSRF a las peticiones que modifican datos
api.interceptors.request.use(config => {

    const metodosProtegidos = [
        'post',
        'put',
        'delete',
        'patch'
    ];

    if (metodosProtegidos.includes(config.method?.toLowerCase())) {

        const csrf = leerCookie('XSRF-TOKEN');

        if (csrf) {
            config.headers['X-XSRF-TOKEN'] = csrf;
        }
    }

    return config;
});

export default api;