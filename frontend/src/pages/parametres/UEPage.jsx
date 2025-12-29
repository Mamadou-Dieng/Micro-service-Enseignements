import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, BookOpen, Layers, Edit2, XCircle, X } from 'lucide-react';
import ParametresService from '../../services/ParametresService';
import Modal from '../../components/common/Modal';

const UEPage = () => {
    const [ues, setUes] = useState([]);
    const [semestres, setSemestres] = useState([]);
    const [formations, setFormations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newUE, setNewUE] = useState({ libelle: '', semestreId: '', formationId: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [ueRes, formRes, semestresRes] = await Promise.all([
                ParametresService.getAllUEs(),
                ParametresService.getAllFormations(),
                ParametresService.getAllSemestres()
            ]);

            console.log("UEs received:", ueRes.data);
            console.log("Formations received:", formRes.data);
            console.log("Semestres received:", semestresRes.data);

            const allSemestres = semestresRes.data || [];
            const allFormations = formRes.data || [];

            // Enrichir les UE avec les informations de formation et semestre
            const enrichedUes = ueRes.data.map(ue => {
                const semestre = allSemestres.find(s => s.id === ue.semestre?.id);
                const formation = allFormations.find(f => f.id === ue.formation?.id);
                const niveau = semestre?.niveau;

                return {
                    ...ue,
                    niveauInfo: niveau?.libelle || 'N/A',
                    semestreInfo: semestre?.libelle || 'N/A',
                    formationInfo: formation?.nom || 'N/A'
                };
            });

            setUes(enrichedUes);
            setSemestres(allSemestres);
            setFormations(allFormations);
            setError(null);
        } catch (err) {
            console.error("fetchData error:", err);
            setError("Erreur lors du chargement des données.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (ue) => {
        console.log("Editing UE:", ue);
        setNewUE({
            id: ue.id,
            libelle: ue.libelle,
            semestreId: ue.semestre?.id?.toString() || '',
            formationId: ue.formation?.id?.toString() || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        console.log("Attempting delete for UE ID:", id);
        if (!id) {
            alert("❌ Erreur: ID manquant pour la suppression");
            return;
        }

        if (window.confirm("Voulez-vous vraiment supprimer cette UE ?")) {
            try {
                await ParametresService.deleteUE(id);
                console.log("Delete successful");
                alert("✅ UE supprimée avec succès !");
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
        console.log("Saving UE. Current Status:", newUE);

        try {
            const dataToSave = {
                libelle: newUE.libelle,
                semestre: semestres.find(s => s.id === parseInt(newUE.semestreId)),
                formation: formations.find(f => f.id === parseInt(newUE.formationId))
            };

            if (newUE.id) {
                console.log("Updating existing UE with ID:", newUE.id);
                if (!newUE.id || newUE.id === 'undefined') {
                    throw new Error("ID invalide pour la mise à jour");
                }
                await ParametresService.updateUE(newUE.id, dataToSave);
                console.log("Update success");
            } else {
                console.log("Creating new UE");
                await ParametresService.createUE(dataToSave);
            }
            fetchData();
            setIsModalOpen(false);
            setNewUE({ libelle: '', semestreId: '', formationId: '' });
            alert("✅ Enregistrement réussi !");
        } catch (err) {
            console.error("Erreur save:", err);
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        }
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Unités d'Enseignement (UE)</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les UE et leurs crédits par formation.</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewUE({ libelle: '', semestreId: '', formationId: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouvelle UE
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <XCircle size={20} /> {error}
                </div>
            )}

            <div className="card" style={{ padding: '0', marginBottom: '2rem' }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-light)' }}>
                    <div className="modern-search-wrapper" style={{ flex: 1 }}>
                        <input
                            type="text"
                            className="modern-search-bar"
                            placeholder="Rechercher une Unité d'Enseignement..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search size={22} className="modern-search-icon" />
                    </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Code</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Libellé</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Formation</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Semestre/Niveau</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>Crédits</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>Coefficient</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                            ) : ues.filter(ue =>
                                ue.libelle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                ue.code?.toLowerCase().includes(searchTerm.toLowerCase())
                            ).map(ue => (
                                <tr key={ue.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <code style={{ fontWeight: '700', color: 'var(--uasz-green)' }}>{ue.code}</code>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', fontWeight: '600' }}>{ue.libelle}</td>
                                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.85rem' }}>{ue.formationInfo}</td>
                                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.85rem' }}>
                                        <div>{ue.semestreInfo}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ue.niveauInfo}</div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                                        <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>{ue.totalCredits}</span>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                                        <span style={{ backgroundColor: '#e0e7ff', color: '#3730a3', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>{ue.totalCoefficients}</span>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--info)' }} onClick={() => handleEdit(ue)} title="Modifier"><Edit2 size={16} /></button>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--danger)' }} onClick={() => handleDelete(ue.id)} title="Supprimer"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de création/édition */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={newUE.id ? "Modifier l'UE" : "Nouvelle Unité d'Enseignement"}
                footer={(
                    <>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button type="submit" form="ue-form" className="btn btn-primary">Enregistrer</button>
                    </>
                )}
            >
                <form id="ue-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="modern-label">Libellé de l'UE</label>
                        <input required type="text" className="modern-input" value={newUE.libelle} onChange={e => setNewUE({ ...newUE, libelle: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Formation</label>
                        <select required className="modern-select" value={newUE.formationId} onChange={e => setNewUE({ ...newUE, formationId: e.target.value })}>
                            <option value="">Sélectionner une formation...</option>
                            {formations.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Semestre</label>
                        <select required className="modern-select" value={newUE.semestreId} onChange={e => setNewUE({ ...newUE, semestreId: e.target.value })}>
                            <option value="">Sélectionner un semestre...</option>
                            {semestres.map(s => <option key={s.id} value={s.id}>{s.libelle} ({s.niveau?.libelle})</option>)}
                        </select>
                    </div>
                    {/* Le coefficient et les crédits sont calculés automatiquement à partir des EC */}
                </form>
            </Modal>
        </div>
    );
};

export default UEPage;
