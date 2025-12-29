import React, { useState, useEffect } from 'react';
import { Search, FileText, CheckCircle, Clock, User, BookOpen, Filter } from 'lucide-react';
import PlanificationService from '../../services/PlanificationService';
import PedagogiqueService from '../../services/PedagogiqueService';
import EnseignantService from '../../services/EnseignantService';

const DeroulementPage = () => {
    const [deroulements, setDeroulements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Data for joining
    const [repartitions, setRepartitions] = useState([]);
    const [enseignants, setEnseignants] = useState([]);
    const [enseignements, setEnseignements] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [derRes, repRes, ensRes, teachRes] = await Promise.all([
                PlanificationService.getAllDeroulements(),
                PedagogiqueService.getAllRepartitions(),
                PedagogiqueService.getAllEnseignements(),
                EnseignantService.getAllEnseignants()
            ]);

            setDeroulements(derRes.data);
            setRepartitions(repRes.data);
            setEnseignements(ensRes.data);
            setEnseignants(teachRes.data);
        } catch (err) {
            console.error("Erreur chargement données:", err);
        } finally {
            setLoading(false);
        }
    };

    const getReportInfo = (deroulement) => {
        const seance = deroulement.seance || {};
        const repartition = repartitions.find(r => r.id === seance.repartitionId) || {};
        const enseignant = enseignants.find(e => e.id === repartition.enseignantId) || {};
        const enseignement = enseignements.find(e => e.id === repartition.enseignementId) || {};

        return {
            date: seance.date,
            heure: seance.heureDebut,
            type: seance.typeSeance,
            enseignant: enseignant.prenom ? `${enseignant.prenom} ${enseignant.nom}` : "Inconnu",
            enseignement: enseignement.libelle || "Enseignement inconnu",
            remarques: deroulement.remarques,
            absents: deroulement.nombreAbsents || 0
        };
    };

    const filteredDeroulements = deroulements.filter(d => {
        const info = getReportInfo(d);
        const search = searchTerm.toLowerCase();
        return (
            info.enseignant.toLowerCase().includes(search) ||
            info.enseignement.toLowerCase().includes(search) ||
            (info.remarques && info.remarques.toLowerCase().includes(search))
        );
    });

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Historique des Rapports</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Consultez les comptes-rendus et les absences signalés par les enseignants.</p>
                </div>
            </div>

            <div className="card" style={{ padding: '0' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: '1rem' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher par enseignant, cours ou contenu..."
                            className="modern-input"
                            style={{ paddingLeft: '45px' }}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="btn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Filter size={18} /> Filtres
                    </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--border-light)' }}>
                                <th style={{ padding: '1.2rem 1rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>DATE & SÉANCE</th>
                                <th style={{ padding: '1.2rem 1rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>ENSEIGNANT</th>
                                <th style={{ padding: '1.2rem 1rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>COURS</th>
                                <th style={{ padding: '1.2rem 1rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>CONTENU / REMARQUES</th>
                                <th style={{ padding: '1.2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>ABSENTS</th>
                                <th style={{ padding: '1.2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontWeight: '600', fontSize: '0.85rem' }}>STATUT</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '4rem' }}><div className="loader"></div></td></tr>
                            ) : filteredDeroulements.length === 0 ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Aucun rapport trouvé.</td></tr>
                            ) : filteredDeroulements.map(d => {
                                const info = getReportInfo(d);
                                return (
                                    <tr key={d.id} className="hvr-light" style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '1.2rem 1rem' }}>
                                            <div style={{ fontWeight: 'bold' }}>{info.date ? new Date(info.date).toLocaleDateString() : 'N/A'}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Clock size={12} /> {info.heure} ({info.type})
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.2rem 1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <User size={16} />
                                                </div>
                                                <span style={{ fontWeight: '500' }}>{info.enseignant}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.2rem 1rem' }}>
                                            <div style={{ fontWeight: '600', color: 'var(--uasz-green-dark)' }}>{info.enseignement}</div>
                                        </td>
                                        <td style={{ padding: '1.2rem 1rem' }}>
                                            <div style={{ maxWidth: '300px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                                {info.remarques || <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Pas de remarques</span>}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.2rem 1rem', textAlign: 'center' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                backgroundColor: info.absents > 0 ? '#fee2e2' : '#f0fdf4',
                                                color: info.absents > 0 ? '#991b1b' : '#166534',
                                                fontSize: '0.8rem',
                                                fontWeight: 'bold'
                                            }}>
                                                {info.absents}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1.2rem 1rem', textAlign: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10b981', fontWeight: 'bold', fontSize: '0.8rem', justifyContent: 'center' }}>
                                                <CheckCircle size={14} /> VALIDÉ
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DeroulementPage;
