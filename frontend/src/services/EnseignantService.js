import api from './api';

const EnseignantService = {
    getAllEnseignants: () => api.get('/api/enseignants'),
    getEnseignantById: (id) => api.get(`/api/enseignants/${id}`),
    getEnseignantByUserId: (userId) => api.get(`/api/enseignants/user/${userId}`),
    createEnseignant: (data) => api.post('/api/enseignants', data),
    createPER: (data) => api.post('/api/enseignants/per', data),
    updatePER: (id, data) => api.put(`/api/enseignants/per/${id}`, data),
    createVacataire: (data) => api.post('/api/enseignants/vacataires', data),
    updateVacataire: (id, data) => api.put(`/api/enseignants/vacataires/${id}`, data),
    archiverEnseignant: (id) => api.put(`/api/enseignants/${id}/archiver`),
    desarchiverEnseignant: (id) => api.put(`/api/enseignants/${id}/desarchiver`),
    deleteEnseignant: (id) => api.delete(`/api/enseignants/${id}`),
    searchEnseignants: (q, archive = false, grade = null, specialite = null, estActif = null) => api.get('/api/enseignants/recherche', {
        params: { q, archive, grade, specialite, estActif }
    }),
    toggleActifEnseignant: (id) => api.put(`/api/enseignants/${id}/toggle-actif`),
};

export default EnseignantService;
