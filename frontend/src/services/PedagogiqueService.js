import api from './api';
import AuthService from './AuthService';

const PedagogiqueService = {
    // Maquettes
    getAllMaquettes: () => api.get('/api/pedagogie/maquettes'),
    getMaquetteById: (id) => api.get(`/api/pedagogie/maquettes/${id}`),
    createMaquette: (data) => api.post('/api/pedagogie/maquettes', data),
    updateMaquette: (id, data) => api.put(`/api/pedagogie/maquettes/${id}`, data),
    validerMaquette: (id) => api.put(`/api/pedagogie/maquettes/${id}/valider`),
    deleteMaquette: (id) => api.delete(`/api/pedagogie/maquettes/${id}`),

    // Voeux
    getAllVoeux: () => api.get('/api/pedagogie/voeux'),
    validerVoeu: (id) => api.put(`/api/pedagogie/voeux/${id}/valider`),
    refuserVoeu: (id) => api.put(`/api/pedagogie/voeux/${id}/refuser`),
    submitVoeu: (enseignantId, ecId, types, commentaire = null, isAdminAction = false) => {
        const typesParam = Array.isArray(types) ? types.join(',') : types;
        return api.post('/api/pedagogie/voeux', null, {
            params: {
                enseignantId,
                ecId,
                types: typesParam,
                commentaire,
                isAdminAction
            }
        });
    },
    getVoeuxByEnseignant: (id) => api.get(`/api/pedagogie/voeux/enseignant/${id}`),
    deleteVoeu: (id) => api.delete(`/api/pedagogie/voeux/${id}`),

    // Repartitions
    getAllRepartitions: () => api.get('/api/pedagogie/repartitions'),
    getRepartitionById: (id) => api.get(`/api/pedagogie/repartitions/${id}`),
    getRepartitionsByEnseignant: (enseignantId) => api.get(`/api/pedagogie/repartitions/enseignant/${enseignantId}`),
    createRepartition: (data) => api.post('/api/pedagogie/repartitions', data),
    updateRepartition: (id, data) => api.put(`/api/pedagogie/repartitions/${id}`, data),
    deleteRepartition: (id) => api.delete(`/api/pedagogie/repartitions/${id}`),

    // Enseignements
    getAllEnseignements: () => api.get('/api/planification/enseignements'),
    createEnseignement: (data) => api.post('/api/planification/enseignements', data),
    updateEnseignement: (id, data) => api.put(`/api/planification/enseignements/${id}`, data),
    deleteEnseignement: (id) => api.delete(`/api/planification/enseignements/${id}`),

    // Notifications
    getNotifications: (userId) => api.get(`/api/pedagogie/notifications/user/${userId}`),
    markNotificationAsRead: (id) => api.put(`/api/pedagogie/notifications/${id}/read`),
    markAllNotificationsAsRead: (userId) => api.put(`/api/pedagogie/notifications/user/${userId}/read-all`),
    deleteNotification: (id) => api.delete(`/api/pedagogie/notifications/${id}`),
    clearAllNotifications: (userId) => api.delete(`/api/pedagogie/notifications/user/${userId}/clear`),
};

export default PedagogiqueService;
