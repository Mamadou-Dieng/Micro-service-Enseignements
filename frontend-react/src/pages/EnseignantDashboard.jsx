import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './EnseignantDashboard.css';

const EnseignantDashboard = () => {
    const [user, setUser] = useState(null);
    const [enseignements, setEnseignements] = useState([]);
    const [emploiDuTemps, setEmploiDuTemps] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const userData = JSON.parse(localStorage.getItem('user'));

            setUser(userData);

            // Charger les enseignements
            const enseignementsResponse = await axios.get(
                `http://localhost:8080/api/voeux/enseignant/${userData.id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setEnseignements(enseignementsResponse.data);

            // Charger l'emploi du temps
            const emploiResponse = await axios.get(
                `http://localhost:8080/api/planning/enseignant/${userData.id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setEmploiDuTemps(emploiResponse.data);

            setLoading(false);
        } catch (error) {
            console.error('Erreur lors du chargement:', error);
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Tableau de bord - Enseignant</h1>
                <div className="user-info">
                    <span>{user?.nom} {user?.prenom}</span>
                </div>
            </header>

            <div className="dashboard-grid">
                {/* Statistiques */}
                <div className="stats-section">
                    <div className="stat-card">
                        <h3>Enseignements</h3>
                        <p className="stat-number">{enseignements.length}</p>
                        <span className="stat-label">Total assigné</span>
                    </div>

                    <div className="stat-card">
                        <h3>Heures/semaine</h3>
                        <p className="stat-number">
                            {enseignements.reduce((acc, e) => acc + (e.volumeHoraire || 0), 0)}
                        </p>
                        <span className="stat-label">Volume horaire</span>
                    </div>

                    <div className="stat-card">
                        <h3>Cours aujourd'hui</h3>
                        <p className="stat-number">
                            {emploiDuTemps.filter(c => {
                                const today = new Date().toDateString();
                                return new Date(c.date).toDateString() === today;
                            }).length}
                        </p>
                        <span className="stat-label">Séances prévues</span>
                    </div>
                </div>

                {/* Mes enseignements */}
                <div className="section">
                    <h2>Mes Enseignements</h2>
                    <div className="enseignements-list">
                        {enseignements && enseignements.length > 0 ? (
                            enseignements.map((ens, index) => (
                                <div key={index} className="enseignement-card">
                                    <h3>{ens.intitule}</h3>
                                    <p>Code: {ens.code}</p>
                                    <p>Type: {ens.type}</p>
                                    <p>Volume: {ens.volumeHoraire}h</p>
                                    <button className="btn-details">Voir détails</button>
                                </div>
                            ))
                        ) : (
                            <p className="empty-message">Aucun enseignement assigné</p>
                        )}
                    </div>
                </div>

                {/* Emploi du temps */}
                <div className="section">
                    <h2>Emploi du Temps</h2>
                    <div className="emploi-list">
                        {emploiDuTemps && emploiDuTemps.length > 0 ? (
                            emploiDuTemps.slice(0, 5).map((cours, index) => (
                                <div key={index} className="cours-card">
                                    <div className="cours-time">
                                        <span className="jour">{new Date(cours.date).toLocaleDateString()}</span>
                                        <span className="horaire">{cours.heureDebut} - {cours.heureFin}</span>
                                    </div>
                                    <div className="cours-info">
                                        <h4>{cours.enseignement}</h4>
                                        <p>Salle: {cours.salle}</p>
                                        <p>Groupe: {cours.groupe}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="empty-message">Aucun cours planifié</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EnseignantDashboard;
