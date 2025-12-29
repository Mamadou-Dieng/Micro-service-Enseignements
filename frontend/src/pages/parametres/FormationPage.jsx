import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, RefreshCcw, XCircle, FileText } from 'lucide-react';
import ParametresService from '../../services/ParametresService';

const FormationPage = () => {
    const [formations, setFormations] = useState([]);
    const [filieres, setFilieres] = useState([]);
    const [niveaux, setNiveaux] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newFormation, setNewFormation] = useState({ nom: '', filiereId: '', niveauId: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [formRes, filRes, nivRes] = await Promise.all([
                ParametresService.getAllFormations(),
                ParametresService.getAllFilieres(),
                ParametresService.getAllNiveaux()
            ]);
            setFormations(formRes.data);
            setFilieres(filRes.data);
            setNiveaux(nivRes.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des données.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (formation) => {
        console.log("Editing Formation:", formation);
        setNewFormation({
            id: formation.id,
            nom: formation.nom,
            filiereId: formation.filiere?.id?.toString() || '',
            niveauId: formation.niveau?.id?.toString() || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        console.log("Attempting delete for Formation ID:", id);
        if (!id) {
            alert("❌ Erreur: ID manquant pour la suppression");
            return;
        }

        if (window.confirm("Voulez-vous vraiment supprimer cette formation ?")) {
            try {
                await ParametresService.deleteFormation(id);
                console.log("Delete successful");
                alert("✅ Formation supprimée avec succès !");
                fetchData();
            } catch (err) {
                console.error("Delete error:", err);
                const message = err.response?.data?.message || err.message || "Erreur inconnue";
                alert(`❌ Erreur lors de la suppression : ${message}`);
                setError(`Erreur lors de la suppression : ${message}`);
            }
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        console.log("Saving Formation. Current Status:", newFormation);

        try {
            const filiere = filieres.find(f => f.id === parseInt(newFormation.filiereId));
            const niveau = niveaux.find(n => n.id === parseInt(newFormation.niveauId));
            const dataToSave = {
                nom: newFormation.nom,
                filiere: filiere,
                niveau: niveau
            };

            if (newFormation.id) {
                console.log("Updating existing Formation with ID:", newFormation.id);
                if (!newFormation.id || newFormation.id === 'undefined') {
                    throw new Error("ID invalide pour la mise à jour");
                }
                await ParametresService.updateFormation(newFormation.id, dataToSave);
                console.log("Update success");
            } else {
                console.log("Creating new Formation");
                await ParametresService.createFormation(dataToSave);
            }

            fetchData();
            setIsModalOpen(false);
            setNewFormation({ nom: '', filiereId: '', niveauId: '' });
            alert("✅ Enregistrement réussi !");
        } catch (err) {
            console.error("Erreur save:", err);
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        }
    };

    const filteredFormations = formations.filter(f =>
        f.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.filiere?.libelle?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Formations</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les programmes de formation académique.</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewFormation({ nom: '', filiereId: '', niveauId: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouvelle Formation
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
                            placeholder="Rechercher par nom, code ou filière..."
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
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Code</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Nom de la Formation</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Filière / Niveau</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                            ) : filteredFormations.map(f => (
                                <tr key={f.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <code style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '4px', fontWeight: '700', color: 'var(--uasz-green)' }}>{f.code}</code>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>{f.nom}</td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ fontSize: '0.9rem' }}>{f.filiere?.libelle}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.niveau?.libelle}</div>
                                    </td>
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
                    <div className="card fade-in" style={{ width: '500px', padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{newFormation.id ? 'Modifier la Formation' : 'Nouvelle Formation'}</h2>
                        <form onSubmit={handleSave}>
                            <div className="form-group">
                                <label className="modern-label">Nom Complet</label>
                                <input required type="text" className="modern-input" placeholder="Ex: Licence en Informatique - Génie Logiciel" value={newFormation.nom} onChange={e => setNewFormation({ ...newFormation, nom: e.target.value })} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="modern-label">Filière</label>
                                    <select required className="modern-select" value={newFormation.filiereId} onChange={e => setNewFormation({ ...newFormation, filiereId: e.target.value })}>
                                        <option value="">Sélectionner...</option>
                                        {filieres.map(fil => <option key={fil.id} value={fil.id}>{fil.libelle}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="modern-label">Niveau</label>
                                    <select required className="modern-select" value={newFormation.niveauId} onChange={e => setNewFormation({ ...newFormation, niveauId: e.target.value })}>
                                        <option value="">Sélectionner...</option>
                                        {niveaux.map(niv => <option key={niv.id} value={niv.id}>{niv.libelle} ({niv.cycle?.libelle})</option>)}
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{newFormation.id ? 'Enregistrer' : 'Créer'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FormationPage;
