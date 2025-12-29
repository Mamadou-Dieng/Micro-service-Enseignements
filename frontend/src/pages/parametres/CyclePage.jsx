import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, RefreshCcw, CheckCircle, XCircle } from 'lucide-react';
import ParametresService from '../../services/ParametresService';

const CyclePage = () => {
    const [cycles, setCycles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCycle, setNewCycle] = useState({ libelle: '', type: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchCycles();
    }, []);

    const fetchCycles = async () => {
        try {
            setLoading(true);
            const response = await ParametresService.getAllCycles();
            setCycles(response.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des cycles.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (cycle) => {
        setNewCycle({
            id: cycle.id,
            libelle: cycle.libelle,
            type: cycle.type || ''
        });
        setIsModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (newCycle.id) {
                await ParametresService.updateCycle(newCycle.id, newCycle);
            } else {
                await ParametresService.createCycle(newCycle);
            }
            fetchCycles();
            setIsModalOpen(false);
            setNewCycle({ libelle: '', type: '' });
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Voulez-vous vraiment supprimer ce cycle ?")) {
            try {
                await ParametresService.deleteCycle(id);
                alert("✅ Cycle supprimé avec succès !");
                fetchCycles();
            } catch (err) {
                console.error("Erreur de suppression:", err);
                const message = err.response?.data?.message || err.message || "Erreur inconnue";
                alert(`❌ Erreur lors de la suppression : ${message}`);
                setError(`Erreur lors de la suppression : ${message}`);
            }
        }
    };

    const filteredCycles = cycles.filter(c =>
        c.libelle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', color: 'var(--uasz-green-dark)', marginBottom: '0.5rem' }}>Cycles Académiques</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les différents cycles d'enseignement de l'université.</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewCycle({ libelle: '', type: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouveau Cycle
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <XCircle size={20} /> {error}
                </div>
            )}

            <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: '1rem' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                        <input
                            type="text"
                            placeholder="Rechercher un cycle..."
                            className="modern-input"
                            style={{ paddingLeft: '45px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="btn" style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }} onClick={fetchCycles}>
                        <RefreshCcw size={18} /> Actualiser
                    </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--border-light)' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600' }}>ID</th>
                                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600' }}>Libellé</th>
                                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Chargement en cours...</td>
                                </tr>
                            ) : filteredCycles.length === 0 ? (
                                <tr>
                                    <td colSpan="3" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Aucun cycle trouvé.</td>
                                </tr>
                            ) : (
                                filteredCycles.map((cycle) => (
                                    <tr key={cycle.id} style={{ borderBottom: '1px solid var(--border-light)', transition: 'var(--transition)' }}>
                                        <td style={{ padding: '1rem 1.5rem', fontWeight: '500' }}>#{cycle.id}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ fontWeight: '600', color: 'var(--uasz-green)' }}>{cycle.libelle}</span>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                <button className="btn" style={{ padding: '6px', backgroundColor: '#f1f5f9', color: 'var(--info)' }} onClick={() => handleEdit(cycle)} title="Modifier">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button className="btn" style={{ padding: '6px', backgroundColor: '#fef2f2', color: 'var(--danger)' }} onClick={() => handleDelete(cycle.id)} title="Supprimer">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de création / modification */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
                    <div className="card fade-in" style={{ width: '400px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{newCycle.id ? 'Modifier le Cycle' : 'Nouveau Cycle'}</h2>
                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label className="modern-label">Libellé du Cycle</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ex: Licence, Master..."
                                    className="modern-input"
                                    value={newCycle.libelle}
                                    onChange={(e) => setNewCycle({ ...newCycle, libelle: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="modern-label">Type de Cycle (Définit les niveaux/semestres auto)</label>
                                <select
                                    required
                                    className="modern-select"
                                    value={newCycle.type}
                                    onChange={(e) => setNewCycle({ ...newCycle, type: e.target.value })}
                                >
                                    <option value="">Sélectionner...</option>
                                    <option value="LICENCE">LICENCE (3 Niveaux, 6 Semestres)</option>
                                    <option value="MASTER">MASTER (2 Niveaux, 4 Semestres)</option>
                                    <option value="DOCTORAT">DOCTORAT (3 Niveaux, 6 Semestres)</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{newCycle.id ? 'Enregistrer' : 'Créer'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CyclePage;
