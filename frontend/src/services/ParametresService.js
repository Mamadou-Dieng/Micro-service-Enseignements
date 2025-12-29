import api from './api';

const ParametresService = {
    // Cycles
    getAllCycles: () => api.get('/api/parametres/cycles'),
    getCycleById: (id) => api.get(`/api/parametres/cycles/${id}`),
    createCycle: (data) => api.post('/api/parametres/cycles', data),
    updateCycle: (id, data) => api.put(`/api/parametres/cycles/${id}`, data),
    deleteCycle: (id) => api.delete(`/api/parametres/cycles/${id}`),

    // Niveaux
    getAllNiveaux: () => api.get('/api/parametres/niveaux'),
    getNiveauById: (id) => api.get(`/api/parametres/niveaux/${id}`),
    createNiveau: (data) => api.post('/api/parametres/niveaux', data),
    updateNiveau: (id, data) => api.put(`/api/parametres/niveaux/${id}`, data),
    deleteNiveau: (id) => api.delete(`/api/parametres/niveaux/${id}`),

    // Filieres
    getAllFilieres: () => api.get('/api/parametres/filieres'),
    getFiliereById: (id) => api.get(`/api/parametres/filieres/${id}`),
    createFiliere: (data) => api.post('/api/parametres/filieres', data),
    updateFiliere: (id, data) => api.put(`/api/parametres/filieres/${id}`, data),
    deleteFiliere: (id) => api.delete(`/api/parametres/filieres/${id}`),

    // Formations
    getAllFormations: () => api.get('/api/parametres/formations'),
    getFormationById: (id) => api.get(`/api/parametres/formations/${id}`),
    createFormation: (data) => api.post('/api/parametres/formations', data),
    updateFormation: (id, data) => api.put(`/api/parametres/formations/${id}`, data),
    deleteFormation: (id) => api.delete(`/api/parametres/formations/${id}`),

    // Classes
    getAllClasses: () => api.get('/api/parametres/classes'),
    getClasseById: (id) => api.get(`/api/parametres/classes/${id}`),
    createClasse: (data, nbGroupes = 0) => api.post('/api/parametres/classes', data, {
        params: { nbGroupes }
    }),
    updateClasse: (id, data, nbGroupes = 0) => api.put(`/api/parametres/classes/${id}`, data, { params: { nbGroupes } }),
    searchClasses: (q, formationId = null, niveauId = null) => api.get('/api/parametres/classes/recherche', {
        params: { q, formationId, niveauId }
    }),
    deleteClasse: (id) => api.delete(`/api/parametres/classes/${id}`),

    // Groupes
    getAllGroupes: () => api.get('/api/parametres/groupes'),
    getGroupeById: (id) => api.get(`/api/parametres/groupes/${id}`),
    getGroupesByClasse: (classeId) => api.get(`/api/parametres/classes/${classeId}/groupes`),
    createGroupe: (data) => api.post('/api/parametres/groupes', data),
    updateGroupe: (id, data) => api.put(`/api/parametres/groupes/${id}`, data),
    deleteGroupe: (id) => api.delete(`/api/parametres/groupes/${id}`),

    // UE
    getAllUEs: () => api.get('/api/parametres/ues'),
    getUEById: (id) => api.get(`/api/parametres/ues/${id}`),
    createUE: (data) => api.post('/api/parametres/ues', data),
    updateUE: (id, data) => api.put(`/api/parametres/ues/${id}`, data),
    deleteUE: (id) => api.delete(`/api/parametres/ues/${id}`),

    // EC
    getAllECs: () => api.get('/api/parametres/ecs'),
    getECById: (id) => api.get(`/api/parametres/ecs/${id}`),
    createEC: (data) => api.post('/api/parametres/ecs', data),
    updateEC: (id, data) => api.put(`/api/parametres/ecs/${id}`, data),
    searchECs: (q, semesterId = null) => api.get('/api/parametres/ecs/recherche', {
        params: { q, semesterId }
    }),
    deleteEC: (id) => api.delete(`/api/parametres/ecs/${id}`),

    // Semestres
    getAllSemestres: () => api.get('/api/parametres/semestres'),
    getSemestreById: (id) => api.get(`/api/parametres/semestres/${id}`),
    createSemestre: (data) => api.post('/api/parametres/semestres', data),
    updateSemestre: (id, data) => api.put(`/api/parametres/semestres/${id}`, data),
    deleteSemestre: (id) => api.delete(`/api/parametres/semestres/${id}`),
    associerSemestreMaquette: (semestreId, maquetteId) => api.put(`/api/parametres/semestres/${semestreId}/associer-maquette/${maquetteId}`),
    dissocierSemestreMaquette: (semestreId) => api.put(`/api/parametres/semestres/${semestreId}/dissocier-maquette`),
    getSemestresByMaquette: (maquetteId) => api.get(`/api/parametres/semestres/maquette/${maquetteId}`),
    getSemestresByClasse: (classeId) => api.get(`/api/parametres/classes/${classeId}/semestres`),

    // Etudiants
    getAllEtudiants: () => api.get('/api/parametres/etudiants'),
    getEtudiantByUserId: (userId) => api.get(`/api/parametres/etudiants/user/${userId}`),
    createEtudiant: (data) => api.post('/api/parametres/etudiants', data),
    updateEtudiant: (id, data) => api.put(`/api/parametres/etudiants/${id}`, data),
    deleteEtudiant: (id) => api.delete(`/api/parametres/etudiants/${id}`),
};

export default ParametresService;
