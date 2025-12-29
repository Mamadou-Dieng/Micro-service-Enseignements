import api from './api';

const PlanificationService = {
    // Emplois
    getAllEmplois: () => api.get('/api/planification/emplois'),
    createEmploiGroupe: (groupeId, nom, typePlanning = 'HEBDOMADAIRE', semestreId = null) => api.post('/api/planification/emplois/groupe', null, {
        params: { groupeId, nom, typePlanning, semestreId }
    }),
    createEmploiEnseignant: (enseignantId, nom, typePlanning = 'HEBDOMADAIRE', semestreId = null) => api.post('/api/planification/emplois/enseignant', null, {
        params: { enseignantId, nom, typePlanning, semestreId }
    }),
    getSeancesForGroupe: (groupeId, classeId, semestreId = null, typePlanning = 'HEBDOMADAIRE') => {
        if (!groupeId) {
            return api.get(`/api/planification/emplois/classe/${classeId}/seances`, {
                params: { semestreId, typePlanning }
            });
        }
        return api.get(`/api/planification/emplois/groupe/${groupeId}/seances`, {
            params: { classeId, semestreId, typePlanning }
        });
    },
    updateEmploi: (id, data) => api.put(`/api/planification/emplois/${id}`, data),
    deleteEmploi: (id) => api.delete(`/api/planification/emplois/${id}`),

    // Seances
    getAllSeances: () => api.get('/api/planification/seances'),
    createSeance: (data) => api.post('/api/planification/seances', data),
    updateSeance: (id, data) => api.put(`/api/planification/seances/${id}`, data),
    getSeancesByEnseignant: (id) => api.get(`/api/planification/seances/enseignant/${id}`),
    deleteSeance: (id) => api.delete(`/api/planification/seances/${id}`),

    // Deroulements
    getAllDeroulements: () => api.get('/api/planification/deroulements'),
    validerSeance: (id, deroulement) => api.post(`/api/planification/seances/${id}/valider`, deroulement),

    // Enseignements
    getAllEnseignements: () => api.get('/api/planification/enseignements'),
};

export default PlanificationService;
