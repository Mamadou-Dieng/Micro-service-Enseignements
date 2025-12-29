import api from './api';

const DashboardService = {
    // Statistiques Globales (Paramètres)
    getGlobalStats: () => {
        return api.get('/api/parametres/stats/count');
    },

    // Statistiques de Planification
    getPlanificationStats: () => {
        return api.get('/api/planification/stats/count');
    },

    // Statistiques Enseignants
    getEnseignantStats: () => {
        return api.get('/api/enseignants'); // À affiner si besoin d'un count spécifique
    },

    // Prochain cours pour un enseignant
    getProchaineSeance: (enseignantId) => {
        return api.get(`/api/planification/seances/prochaine/enseignant/${enseignantId}`);
    },

    // Notifications non lues
    getUnreadNotificationsCount: (userId) => {
        return api.get(`/api/notifications/user/${userId}/count-unread`);
    }
};

export default DashboardService;
