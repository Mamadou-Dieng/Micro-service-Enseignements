import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Calendar, Edit2, Info, X } from 'lucide-react';
import ParametresService from '../../services/ParametresService';
import Modal from '../../components/common/Modal';

const SemestrePage = () => {
    const [semestres, setSemestres] = useState([]);
    const [niveaux, setNiveaux] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newSemestre, setNewSemestre] = useState({ libelle: '', niveauId: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [semRes, nivRes] = await Promise.all([
                ParametresService.getAllSemestres(),
                ParametresService.getAllNiveaux()
            ]);
            setSemestres(semRes.data);
            setNiveaux(nivRes.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des données.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (s) => {
        console.log("Editing Semestre:", s);
        setNewSemestre({
            id: s.id,
            libelle: s.libelle,
            niveauId: s.niveau?.id?.toString() || ''
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        console.log("Attempting delete for Semestre ID:", id);
        if (!id) {
            alert("❌ Erreur: ID manquant pour la suppression");
            return;
        }

        if (window.confirm("Voulez-vous vraiment supprimer ce semestre ?")) {
            try {
                await ParametresService.deleteSemestre(id);
                console.log("Delete successful");
                alert("✅ Semestre supprimé avec succès !");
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
        console.log("Saving Semestre. Current Status:", newSemestre);

        try {
            const dataToSave = {
                libelle: newSemestre.libelle,
                nom: newSemestre.libelle,
                numero: parseInt(newSemestre.libelle.replace(/\D/g, '') || 1),
                niveau: niveaux.find(n => n.id === parseInt(newSemestre.niveauId))
            };

            if (newSemestre.id) {
                console.log("Updating existing Semestre with ID:", newSemestre.id);
                if (!newSemestre.id || newSemestre.id === 'undefined') {
                    throw new Error("ID invalide pour la mise à jour");
                }
                await ParametresService.updateSemestre(newSemestre.id, dataToSave);
                console.log("Update success");
            } else {
                console.log("Creating new Semestre");
                await ParametresService.createSemestre(dataToSave);
            }
            fetchData();
            setIsModalOpen(false);
            setNewSemestre({ libelle: '', niveauId: '' });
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
                    <h1 style={{ fontSize: '1.8rem' }}>Semestres</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Définissez les périodes académiques (S1, S2...).</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewSemestre({ libelle: '', niveauId: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouveau Semestre
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Info size={20} /> {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <p>Chargement...</p>
                ) : semestres.map(s => (
                    <div key={s.id} className="card fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ backgroundColor: 'var(--uasz-accent)', color: 'var(--uasz-green-dark)', padding: '10px', borderRadius: '10px' }}>
                                <Calendar size={20} />
                            </div>
                            <div>
                                <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{s.libelle}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.niveau?.libelle}</div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '5px' }}>
                            <button className="btn" style={{ padding: '6px', color: 'var(--info)', backgroundColor: 'transparent' }} onClick={() => handleEdit(s)}>
                                <Edit2 size={18} />
                            </button>
                            <button className="btn" style={{ padding: '6px', color: 'var(--danger)', backgroundColor: 'transparent' }} onClick={() => handleDelete(s.id)}>
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal de création/édition */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={newSemestre.id ? 'Modifier le Semestre' : 'Nouveau Semestre'}
                footer={(
                    <>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button type="submit" form="semestre-form" className="btn btn-primary">Enregistrer</button>
                    </>
                )}
            >
                <form id="semestre-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="modern-label">Libellé du semestre</label>
                        <input required type="text" className="modern-input" value={newSemestre.libelle} onChange={e => setNewSemestre({ ...newSemestre, libelle: e.target.value })} placeholder="S1, S2..." />
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Niveau d'étude</label>
                        <select required className="modern-select" value={newSemestre.niveauId} onChange={e => setNewSemestre({ ...newSemestre, niveauId: e.target.value })}>
                            <option value="">Sélectionner un niveau...</option>
                            {niveaux.map(niv => (
                                <option key={niv.id} value={niv.id}>{niv.libelle} ({niv.cycle?.libelle})</option>
                            ))}
                        </select>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default SemestrePage;
