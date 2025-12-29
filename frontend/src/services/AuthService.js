import api from './api';

const AuthService = {
    login: async (credentials) => {
        const response = await api.post('/api/auth/login', credentials);
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data));
        }
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        if (!userStr) return null;
        const user = JSON.parse(userStr);
        // Normaliser l'ID : le backend envoie 'userId', le frontend attend souvent 'id'
        if (user.userId && !user.id) {
            user.id = user.userId;
        }
        return user;
    },

    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },

    changePassword: async (userId, oldPassword, newPassword) => {
        return await api.post(`/api/auth/change-password/${userId}`, { oldPassword, newPassword });
    },

    resetPassword: async (email, newPassword) => {
        return await api.post('/api/auth/admin/reset-password', { email, newPassword });
    },

    getAllUsers: async () => {
        return await api.get('/api/auth/users');
    }
};

export default AuthService;
