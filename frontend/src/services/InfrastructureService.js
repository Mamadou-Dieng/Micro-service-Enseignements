import api from './api';

const InfrastructureService = {
    // Bâtiments
    getAllBatiments: () => api.get('/api/infrastructure/batiments'),

    getBatimentById: (id) => api.get(`/api/infrastructure/batiments/${id}`),

    createBatiment: (batiment) => api.post('/api/infrastructure/batiments', batiment),

    updateBatiment: (id, batiment) => api.put(`/api/infrastructure/batiments/${id}`, batiment),

    deleteBatiment: (id) => api.delete(`/api/infrastructure/batiments/${id}`),

    // Salles
    getAllSalles: () => api.get('/api/infrastructure/salles'),

    getSalleById: (id) => api.get(`/api/infrastructure/salles/${id}`),

    createSalle: (salle) => api.post('/api/infrastructure/salles', salle),

    updateSalle: (id, salle) => api.put(`/api/infrastructure/salles/${id}`, salle),

    deleteSalle: (id) => api.delete(`/api/infrastructure/salles/${id}`)
};

export default InfrastructureService;

