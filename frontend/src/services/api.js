import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080', // Gateway Service
    headers: {
        'Content-Type': 'application/json',
    },
});

// Intercepteur pour ajouter le Token JWT
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`📡 [API Request] ${config.method.toUpperCase()} ${config.url}`, config.data);
        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs d'authentification (401/403)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
