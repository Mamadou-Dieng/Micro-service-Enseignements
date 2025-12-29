import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Briefcase, Mail, UserCheck } from 'lucide-react';
import EnseignantService from '../../services/EnseignantService';

const VacatairePage = () => {
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleManageAccount = (email) => {
        navigate('/admin/users', { state: { email } });
    };

    useEffect(() => {
        fetchVacataires();
    }, []);

    const fetchVacataires = async () => {
        try {
            setLoading(true);
            const response = await EnseignantService.getAllEnseignants();
            // Les vacataires n'ont pas de numeroRecrutement mais ont souvent un employeur ou autre champ spécifique
            setEnseignants(response.data.filter(e => e.numeroRecrutement === undefined || e.numeroRecrutement === null));
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des vacataires.");
        } finally {
            setLoading(false);
        }
    };

    const filtered = enseignants.filter(e =>
        `${e.prenom} ${e.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.matricule.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem' }}>Enseignants Vacataires</h1>
                <p style={{ color: 'var(--text-muted)' }}>Gestion des vacataires et des intervenants extérieurs.</p>
            </div>

            <div className="card" style={{ padding: '0' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ position: 'relative' }}>
                        <Search style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher un vacataire..."
                            className="modern-input"
                            style={{ paddingLeft: '45px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Matricule</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Nom Complet</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Email</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Spécialité</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Aucun vacataire trouvé.</td></tr>
                            ) : filtered.map(e => (
                                <tr key={e.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ fontWeight: '700', color: 'var(--uasz-green)' }}>{e.matricule}</div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>{e.prenom} {e.nom}</td>
                                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Mail size={14} /> {e.emailProfessionnel}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>{e.specialite}</td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <button className="btn" style={{ padding: '6px', color: 'var(--info)' }} onClick={() => handleManageAccount(e.emailProfessionnel)} title="Gérer le compte"><UserCheck size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default VacatairePage;
