import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, FileText, Info, Edit2, X } from 'lucide-react';
import ParametresService from '../../services/ParametresService';
import Modal from '../../components/common/Modal';
import EcRow from '../../components/parametres/EcRow';


const ECPage = () => {
    const [ecs, setEcs] = useState([]);
    const [ues, setUes] = useState([]);
    const [semestres, setSemestres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSemester, setSelectedSemester] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEC, setNewEC] = useState({ code: '', libelle: '', ueId: '', vhcm: 0, vhtd: 0, vhtp: 0, tpe: 0, coefficient: 1, ects: 0 });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, [searchTerm, selectedSemester]);

    const fetchData = async () => {
        try {
            setLoading(true);
            let ecReq;
            if (!searchTerm && !selectedSemester) {
                ecReq = ParametresService.getAllECs();
            } else {
                ecReq = ParametresService.searchECs(searchTerm, selectedSemester || null);
            }

            const [ecRes, ueRes, semRes] = await Promise.all([
                ecReq,
                ParametresService.getAllUEs(),
                ParametresService.getAllSemestres()
            ]);
            setEcs(ecRes.data);
            setUes(ueRes.data);
            setSemestres(semRes.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des données.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (ec) => {
        console.log("Editing EC:", ec);
        setNewEC({
            id: ec.id,
            code: ec.code || '',
            libelle: ec.libelle,
            ueId: ec.ue?.id?.toString() || '',
            vhcm: ec.vhcm || 0,
            vhtd: ec.vhtd || 0,
            vhtp: ec.vhtp || 0,
            tpe: ec.tpe || 0,
            coefficient: ec.coefficient || 1,
            ects: ec.ects || 0
        });
        setIsModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        console.log("Saving EC. Current Status:", newEC);

        try {
            const dataToSave = {
                code: newEC.code,
                libelle: newEC.libelle,
                vhcm: parseInt(newEC.vhcm || 0),
                vhtd: parseInt(newEC.vhtd || 0),
                vhtp: parseInt(newEC.vhtp || 0),
                tpe: parseInt(newEC.tpe || 0),
                coefficient: parseInt(newEC.coefficient || 1),
                ects: parseFloat(newEC.ects || 0),
                ue: ues.find(u => u.id === parseInt(newEC.ueId))
            };

            if (newEC.id) {
                console.log("Updating existing EC with ID:", newEC.id);
                // Validation de l'ID avant envoi
                if (!newEC.id || newEC.id === 'undefined') {
                    throw new Error("ID invalide pour la mise à jour");
                }
                const response = await ParametresService.updateEC(newEC.id, dataToSave);
                console.log("Update response:", response);
            } else {
                console.log("Creating new EC");
                await ParametresService.createEC(dataToSave);
            }
            fetchData();
            setIsModalOpen(false);
            setNewEC({ code: '', libelle: '', ueId: '', vhcm: 0, vhtd: 0, vhtp: 0, tpe: 0, coefficient: 1, ects: 0 });
            alert("✅ Enregistrement réussi !");
        } catch (err) {
            console.error("Erreur save:", err);
            const message = err.response?.data?.message || err.message || "Erreur lors de l'enregistrement.";
            alert(`❌ Erreur : ${message}\nVérifiez la console pour plus de détails.`);
            setError(message);
        }
    };

    const handleDelete = async (id) => {
        console.log("Attempting delete for ID:", id);
        if (!id) {
            alert("❌ Erreur: ID manquant pour la suppression");
            return;
        }

        // Utilisation d'un simple confirm natif
        if (window.confirm(`Voulez-vous vraiment supprimer l'EC #${id} ?`)) {
            try {
                console.log("Calling delete service...");
                await ParametresService.deleteEC(id);
                console.log("Delete successful");
                alert("✅ EC supprimé avec succès !");
                fetchData();
            } catch (err) {
                console.error("Delete error:", err);
                const message = err.response?.data?.message || err.message || "Erreur inconnue";
                alert(`❌ Erreur lors de la suppression : ${message}`);
            }
        } else {
            console.log("Delete cancelled by user");
        }
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Éléments Constitutifs (EC)</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les cours individuels (CM, TD, TP) et leurs volumes horaires.</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewEC({ code: '', libelle: '', ueId: '', vhcm: 0, vhtd: 0, vhtp: 0, tpe: 0, coefficient: 1, ects: 0 });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouvel EC
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Info size={20} /> {error}
                </div>
            )}

            <div className="card" style={{ padding: '0' }}>
                <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: '1rem' }}>
                    <div className="modern-search-wrapper" style={{ flex: 2 }}>
                        <input
                            type="text"
                            className="modern-search-bar"
                            placeholder="Rechercher un EC (libellé ou code)..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <Search size={22} className="modern-search-icon" />
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <select
                            className="modern-select"
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value)}
                        >
                            <option value="">Tous les semestres</option>
                            {semestres.map(s => (
                                <option key={s.id} value={s.id}>
                                    {s.libelle} {s.niveau ? `(${s.niveau.libelle})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Code</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Libellé</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>UE Parente</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Crédits</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Type</th>
                                <th style={{ padding: '1rem', textAlign: 'center' }}>Volume Horaire</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                            ) : ecs.length === 0 ? (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Aucun EC trouvé</td></tr>
                            ) : (
                                ecs.map(ec => (
                                    <EcRow
                                        key={ec.id}
                                        ec={ec}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                    />
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de création/édition */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={newEC.id ? "Modifier l'EC" : "Nouvel Élément Constitutif"}
                footer={(
                    <>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button type="submit" form="ec-form" className="btn btn-primary">Enregistrer</button>
                    </>
                )}
            >
                <form id="ec-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="modern-label">Code de l'EC (Optionnel)</label>
                        <input type="text" className="modern-input" placeholder="Laisser vide pour auto-génération" value={newEC.code} onChange={e => setNewEC({ ...newEC, code: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Libellé de l'EC</label>
                        <input required type="text" className="modern-input" value={newEC.libelle} onChange={e => setNewEC({ ...newEC, libelle: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Unité d'Enseignement (UE)</label>
                        <select required className="modern-select" value={newEC.ueId} onChange={e => setNewEC({ ...newEC, ueId: e.target.value })}>
                            <option value="">Sélectionner l'UE...</option>
                            {ues.map(u => <option key={u.id} value={u.id}>{u.libelle} ({u.formation?.nom})</option>)}
                        </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="modern-label">Heures CM</label>
                            <input type="number" required className="modern-input" value={newEC.vhcm} onChange={e => setNewEC({ ...newEC, vhcm: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Heures TD</label>
                            <input type="number" required className="modern-input" value={newEC.vhtd} onChange={e => setNewEC({ ...newEC, vhtd: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Heures TP</label>
                            <input type="number" required className="modern-input" value={newEC.vhtp} onChange={e => setNewEC({ ...newEC, vhtp: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">TPE (Travail Perso)</label>
                            <input type="number" required className="modern-input" value={newEC.tpe} onChange={e => setNewEC({ ...newEC, tpe: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Crédits (ECTS)</label>
                            <input type="number" step="0.5" min="0" required className="modern-input" value={newEC.ects} onChange={e => setNewEC({ ...newEC, ects: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Coefficient</label>
                            <input type="number" required className="modern-input" value={newEC.coefficient} onChange={e => setNewEC({ ...newEC, coefficient: e.target.value })} />
                        </div>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default ECPage;
