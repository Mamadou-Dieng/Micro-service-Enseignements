import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, RefreshCcw, XCircle } from 'lucide-react';
import ParametresService from '../../services/ParametresService';

const FilierePage = () => {
    const [filieres, setFilieres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newFiliere, setNewFiliere] = useState({ libelle: '', description: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchFilieres();
    }, []);

    const fetchFilieres = async () => {
        try {
            setLoading(true);
            const response = await ParametresService.getAllFilieres();
            setFilieres(response.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des filières.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (filiere) => {
        setNewFiliere({
            id: filiere.id,
            libelle: filiere.libelle,
            description: filiere.description || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Voulez-vous vraiment supprimer cette filière ?")) {
            try {
                await ParametresService.deleteFiliere(id);
                alert("✅ Filière supprimée avec succès !");
                fetchFilieres();
            } catch (err) {
                console.error("Erreur de suppression:", err);
                const message = err.response?.data?.message || err.message || "Erreur inconnue";
                alert(`❌ Erreur lors de la suppression : ${message}`);
                setError(`Erreur lors de la suppression : ${message}`);
            }
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (newFiliere.id) {
                await ParametresService.updateFiliere(newFiliere.id, newFiliere);
            } else {
                await ParametresService.createFiliere(newFiliere);
            }
            fetchFilieres();
            setIsModalOpen(false);
            setNewFiliere({ libelle: '', description: '' });
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        }
    };

    const filteredFilieres = filieres.filter(f =>
        f.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (f.description && f.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Filières</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les filières d'enseignement (ex: Informatique, Gestion...).</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewFiliere({ libelle: '', description: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouvelle Filière
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <XCircle size={20} /> {error}
                </div>
            )}

            <div className="card" style={{ padding: '0' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: '1rem' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher une filière..."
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
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Libellé</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Description</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="3" style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</td></tr>
                            ) : filteredFilieres.map(f => (
                                <tr key={f.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>{f.libelle}</td>
                                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{f.description || '-'}</td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--info)' }} onClick={() => handleEdit(f)} title="Modifier"><Edit2 size={16} /></button>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--danger)' }} onClick={() => handleDelete(f.id)} title="Supprimer"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card fade-in" style={{ width: '450px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{newFiliere.id ? 'Modifier la Filière' : 'Nouvelle Filière'}</h2>
                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label className="modern-label">Nom de la filière</label>
                                <input required type="text" className="modern-input" value={newFiliere.libelle} onChange={e => setNewFiliere({ ...newFiliere, libelle: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="modern-label">Description (facultatif)</label>
                                <textarea
                                    className="modern-input"
                                    style={{ minHeight: '100px', resize: 'vertical' }}
                                    value={newFiliere.description}
                                    onChange={e => setNewFiliere({ ...newFiliere, description: e.target.value })}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{newFiliere.id ? 'Enregistrer' : 'Créer'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FilierePage;
