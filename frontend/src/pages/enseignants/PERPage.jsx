import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Hash, Star, UserCheck } from 'lucide-react';
import EnseignantService from '../../services/EnseignantService';

const PERPage = () => {
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const handleManageAccount = (email) => {
        navigate('/admin/users', { state: { email } });
    };

    useEffect(() => {
        fetchPER();
    }, []);

    const fetchPER = async () => {
        try {
            setLoading(true);
            // On peut soit filtrer au front, soit appeler un endpoint dédié si existant
            // Ici on va simuler ou utiliser la liste globale filtrée si l'api est générique
            const response = await EnseignantService.getAllEnseignants();
            // Filtrage pour ne garder que les PER (identifiables par la présence d'un numéro de recrutement ou type)
            // Dans le modèle, EnseignantPER est une sous-classe. L'API retourne souvent le type.
            setEnseignants(response.data.filter(e => e.numeroRecrutement !== undefined && e.numeroRecrutement !== null));
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des PER.");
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
                <h1 style={{ fontSize: '1.8rem' }}>Enseignants Permanents (PER)</h1>
                <p style={{ color: 'var(--text-muted)' }}>Liste des enseignants titulaires avec numéro de recrutement.</p>
            </div>

            <div className="card" style={{ padding: '0' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ position: 'relative' }}>
                        <Search style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher un PER..."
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
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>N° Recrutement</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Grade</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Aucun PER trouvé.</td></tr>
                            ) : filtered.map(e => (
                                <tr key={e.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ fontWeight: '700', color: 'var(--uasz-green)' }}>{e.matricule}</div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>{e.prenom} {e.nom}</td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '4px 8px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700' }}>
                                            {e.numeroRecrutement}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>{e.grade}</td>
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

export default PERPage;
