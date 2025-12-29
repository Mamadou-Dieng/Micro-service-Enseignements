import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, RefreshCcw, XCircle } from 'lucide-react';
import ParametresService from '../../services/ParametresService';

const NiveauPage = () => {
    const [niveaux, setNiveaux] = useState([]);
    const [cycles, setCycles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newNiveau, setNewNiveau] = useState({ numero: '', libelle: '', cycleId: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [niveauxRes, cyclesRes] = await Promise.all([
                ParametresService.getAllNiveaux(),
                ParametresService.getAllCycles()
            ]);
            setNiveaux(niveauxRes.data);
            setCycles(cyclesRes.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des données.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (niveau) => {
        setNewNiveau({
            id: niveau.id,
            numero: niveau.numero.toString(),
            libelle: niveau.libelle,
            cycleId: niveau.cycle?.id.toString()
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Voulez-vous vraiment supprimer ce niveau ?")) {
            try {
                await ParametresService.deleteNiveau(id);
                alert("✅ Niveau supprimé avec succès !");
                fetchData();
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
            const cycle = cycles.find(c => c.id === parseInt(newNiveau.cycleId));
            const dataToSave = {
                numero: parseInt(newNiveau.numero),
                libelle: newNiveau.libelle,
                cycle: cycle
            };

            if (newNiveau.id) {
                await ParametresService.updateNiveau(newNiveau.id, dataToSave);
            } else {
                await ParametresService.createNiveau(dataToSave);
            }
            fetchData();
            setIsModalOpen(false);
            setNewNiveau({ numero: '', libelle: '', cycleId: '' });
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        }
    };

    const filteredNiveaux = niveaux.filter(n =>
        n.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.cycle?.libelle?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', color: 'var(--uasz-green-dark)', marginBottom: '0.5rem' }}>Niveaux d'Études</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Définissez les niveaux scolaires par cycle (ex: L1 dans le cycle Licence).</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewNiveau({ numero: '', libelle: '', cycleId: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouveau Niveau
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
                            placeholder="Rechercher un niveau ou un cycle..."
                            className="modern-input"
                            style={{ paddingLeft: '45px' }}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="btn" style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }} onClick={fetchData}>
                        <RefreshCcw size={18} /> Actualiser
                    </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid var(--border-light)' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600' }}>Cycle</th>
                                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600' }}>Numéro</th>
                                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600' }}>Libellé</th>
                                <th style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)', fontWeight: '600', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Chargement...</td>
                                </tr>
                            ) : filteredNiveaux.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Aucun niveau trouvé.</td>
                                </tr>
                            ) : (
                                filteredNiveaux.map((niveau) => (
                                    <tr key={niveau.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700' }}>
                                                {niveau.cycle?.libelle}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>{niveau.numero}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{niveau.libelle}</td>
                                        <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                                <button className="btn" style={{ padding: '6px', backgroundColor: '#f1f5f9', color: 'var(--info)' }} onClick={() => handleEdit(niveau)} title="Modifier"><Edit2 size={16} /></button>
                                                <button className="btn" style={{ padding: '6px', backgroundColor: '#fef2f2', color: 'var(--danger)' }} onClick={() => handleDelete(niveau.id)} title="Supprimer"><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
                    <div className="card fade-in" style={{ width: '450px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{newNiveau.id ? 'Modifier le Niveau' : 'Nouveau Niveau'}</h2>
                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label className="modern-label">Cycle</label>
                                <select
                                    required
                                    className="modern-select"
                                    value={newNiveau.cycleId}
                                    onChange={(e) => setNewNiveau({ ...newNiveau, cycleId: e.target.value })}
                                >
                                    <option value="">Sélectionner un cycle...</option>
                                    {cycles.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                                </select>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="modern-label">Numéro</label>
                                    <input type="number" required placeholder="Ex: 1" className="modern-input" value={newNiveau.numero} onChange={(e) => setNewNiveau({ ...newNiveau, numero: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label className="modern-label">Libellé</label>
                                    <input type="text" required placeholder="Ex: Licence 1" className="modern-input" value={newNiveau.libelle} onChange={(e) => setNewNiveau({ ...newNiveau, libelle: e.target.value })} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{newNiveau.id ? 'Enregistrer' : 'Créer'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NiveauPage;
