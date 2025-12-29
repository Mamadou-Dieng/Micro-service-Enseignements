import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, GraduationCap, Layers, User, Info, Edit2, X } from 'lucide-react';
import ParametresService from '../../services/ParametresService';
import Modal from '../../components/common/Modal';

const EtudiantPage = () => {
    const [etudiants, setEtudiants] = useState([]);
    const [classes, setClasses] = useState([]);
    const [groupes, setGroupes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEtudiant, setNewEtudiant] = useState({
        nom: '', prenom: '', email: '',
        classeId: '', groupeId: ''
    });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [etuRes, classRes, groupRes] = await Promise.all([
                ParametresService.getAllEtudiants(),
                ParametresService.getAllClasses(),
                ParametresService.getAllGroupes()
            ]);
            setEtudiants(etuRes.data);
            setClasses(classRes.data);
            setGroupes(groupRes.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des données.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (e) => {
        setNewEtudiant({
            id: e.id,
            nom: e.nom,
            prenom: e.prenom,
            email: e.email,
            classeId: e.classe?.id.toString(),
            groupeId: e.groupe?.id.toString()
        });
        setIsModalOpen(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const dataToSave = {
                nom: newEtudiant.nom,
                prenom: newEtudiant.prenom,
                email: newEtudiant.email,
                classe: classes.find(c => c.id === parseInt(newEtudiant.classeId)),
                groupe: groupes.find(g => g.id === parseInt(newEtudiant.groupeId))
            };

            if (newEtudiant.id) {
                await ParametresService.updateEtudiant(newEtudiant.id, dataToSave);
                alert("✅ Étudiant mis à jour avec succès !");
            } else {
                await ParametresService.createEtudiant(dataToSave);
                alert("✅ Étudiant créé avec succès !\n\nUn email a été envoyé avec les identifiants.");
            }

            fetchData();
            setIsModalOpen(false);
            setNewEtudiant({ nom: '', prenom: '', email: '', classeId: '', groupeId: '' });
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Voulez-vous vraiment supprimer cet étudiant ?")) return;
        try {
            await ParametresService.deleteEtudiant(id);
            alert("✅ Étudiant supprimé avec succès !");
            fetchData();
        } catch (err) {
            console.error("Erreur de suppression:", err);
            const message = err.response?.data?.message || err.message || "Erreur inconnue";
            alert(`❌ Erreur lors de la suppression : ${message}`);
            setError(`Erreur lors de la suppression : ${message}`);
        }
    };

    // Filtrer les groupes par classe sélectionnée
    const filteredGroupes = groupes.filter(g => g.classe?.id === parseInt(newEtudiant.classeId));

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Gestion des Étudiants</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les inscriptions et les affiliations aux classes/groupes.</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewEtudiant({ nom: '', prenom: '', email: '', classeId: '', groupeId: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouvel Étudiant
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Info size={20} /> {error}
                </div>
            )}

            <div className="card" style={{ padding: '0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: '#f8fafc' }}>
                        <tr>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Matricule</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Nom & Prénom</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Classe</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Groupe</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                        ) : etudiants.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Aucun étudiant.</td></tr>
                        ) : etudiants.map(e => (
                            <tr key={e.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{e.matricule}</td>
                                <td style={{ padding: '1rem' }}>{e.prenom} {e.nom}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ backgroundColor: '#f1f5f9', padding: '4px 8px', borderRadius: '6px', fontSize: '0.85rem' }}>
                                        {e.classe?.nom}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '4px 8px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600' }}>
                                        {e.groupe?.nom}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                        <button className="btn" style={{ padding: '6px', color: 'var(--info)', backgroundColor: 'transparent' }} onClick={() => handleEdit(e)} title="Modifier">
                                            <Edit2 size={18} />
                                        </button>
                                        <button className="btn" onClick={() => handleDelete(e.id)} style={{ color: 'var(--danger)', padding: '6px', backgroundColor: 'transparent' }} title="Supprimer">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal de création/édition */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={newEtudiant.id ? "Modifier l'Étudiant" : "Inscrire un Étudiant"}
                footer={(
                    <>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button type="submit" form="etudiant-form" className="btn btn-primary">{newEtudiant.id ? 'Enregistrer' : 'Inscrire'}</button>
                    </>
                )}
            >
                <form id="etudiant-form" onSubmit={handleSave}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="modern-label">Prénom</label>
                            <input placeholder="Prénom" required className="modern-input" value={newEtudiant.prenom} onChange={e => setNewEtudiant({ ...newEtudiant, prenom: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Nom</label>
                            <input placeholder="Nom" required className="modern-input" value={newEtudiant.nom} onChange={e => setNewEtudiant({ ...newEtudiant, nom: e.target.value })} />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Email</label>
                        <input placeholder="Email" type="email" required className="modern-input" value={newEtudiant.email} onChange={e => setNewEtudiant({ ...newEtudiant, email: e.target.value })} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="modern-label">Classe</label>
                            <select required className="modern-select" value={newEtudiant.classeId} onChange={e => setNewEtudiant({ ...newEtudiant, classeId: e.target.value, groupeId: '' })}>
                                <option value="">Sélectionner Classe...</option>
                                {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Groupe</label>
                            <select required className="modern-select" value={newEtudiant.groupeId} onChange={e => setNewEtudiant({ ...newEtudiant, groupeId: e.target.value })}>
                                <option value="">Sélectionner Groupe...</option>
                                {filteredGroupes.map(g => <option key={g.id} value={g.id}>{g.nom}</option>)}
                            </select>
                        </div>
                    </div>

                    {!newEtudiant.id && (
                        <div style={{ padding: '15px', backgroundColor: '#eff6ff', borderRadius: '12px', marginTop: '10px', border: '1px solid #bfdbfe' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                <Info size={18} color="#3b82f6" />
                                <strong style={{ color: '#1e40af' }}>Informations automatiques</strong>
                            </div>
                            <ul style={{ margin: 0, paddingLeft: '28px', color: '#1e40af', fontSize: '0.9rem', lineHeight: '1.8' }}>
                                <li>Le <strong>matricule</strong> sera généré automatiquement (ETU####)</li>
                                <li>Un <strong>compte utilisateur</strong> sera créé automatiquement</li>
                                <li>Un <strong>email</strong> sera envoyé avec les identifiants de connexion</li>
                            </ul>
                        </div>
                    )}
                </form>
            </Modal>
        </div>
    );
};

export default EtudiantPage;
