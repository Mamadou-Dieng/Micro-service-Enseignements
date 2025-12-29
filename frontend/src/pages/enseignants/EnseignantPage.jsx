import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Archive, UserCheck, Trash2, Mail, Hash, Power, X, Edit } from 'lucide-react';
import EnseignantService from '../../services/EnseignantService';
import Modal from '../../components/common/Modal';

const EnseignantPage = () => {
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterArchive, setFilterArchive] = useState(false);
    const [selectedGrade, setSelectedGrade] = useState('');
    const [selectedSpecialite, setSelectedSpecialite] = useState('');
    const [selectedActif, setSelectedActif] = useState('');
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    const grades = ['PROFESSEUR_TITULAIRE', 'MAITRE_DE_CONFERENCES', 'MAITRE_ASSISTANT', 'ASSISTANT', 'VACATAIRE'];

    useEffect(() => {
        fetchEnseignants();
    }, [filterArchive, selectedGrade, selectedActif, selectedSpecialite]);

    const fetchEnseignants = async () => {
        try {
            setLoading(true);
            const response = await EnseignantService.searchEnseignants(
                searchTerm,
                filterArchive,
                selectedGrade || null,
                selectedSpecialite || null,
                selectedActif === '' ? null : selectedActif === 'true'
            );
            setEnseignants(response.data || []);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des enseignants.");
        } finally {
            setLoading(false);
        }
    };

    const handleArchive = async (id, currentStatus) => {
        try {
            if (currentStatus) {
                await EnseignantService.desarchiverEnseignant(id);
            } else {
                await EnseignantService.archiverEnseignant(id);
            }
            fetchEnseignants();
        } catch (err) {
            setError("Erreur lors du changement de statut d'archivage.");
        }
    };

    const handleToggleActif = async (id) => {
        try {
            await EnseignantService.toggleActifEnseignant(id);
            fetchEnseignants();
        } catch (err) {
            setError("Erreur lors du changement de statut d'activité.");
        }
    };

    const handleDelete = async (id, name) => {
        console.log("Attempting delete for Enseignant ID:", id, "Name:", name);
        if (!id) {
            alert("❌ Erreur: ID d'enseignant manquant");
            return;
        }

        if (window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement l'enseignant ${name} ainsi que son compte utilisateur ?`)) {
            try {
                await EnseignantService.deleteEnseignant(id);
                console.log("Delete successful");
                fetchEnseignants();
                alert("✅ Enseignant supprimé avec succès.");
            } catch (err) {
                console.error("Delete error:", err);
                setError("Erreur lors de la suppression de l'enseignant.");
                alert("❌ Erreur lors de la suppression : " + (err.response?.data?.message || err.message));
            }
        }
    };

    const handleManageAccount = (email) => {
        navigate('/admin/users', { state: { email } });
    };

    // State pour la modale
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [typeEnseignant, setTypeEnseignant] = useState('PER'); // 'PER' ou 'VACATAIRE'
    const [formData, setFormData] = useState({
        nom: '', prenom: '',
        emailProfessionnel: '', specialite: '',
        grade: 'ASSISTANT',
        // PER specific
        numeroRecrutement: '',
        dateRecrutement: '',
        // Vacataire specific
        tauxHoraire: '',
        heuresMax: '0.0'
    });

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const resetForm = () => {
        setFormData({
            nom: '', prenom: '',
            emailProfessionnel: '', specialite: '',
            grade: 'ASSISTANT',
            numeroRecrutement: '',
            dateRecrutement: '',
            tauxHoraire: '',
            heuresMax: ''
        });
        setShowModal(false);
        setEditingId(null);
    };

    const handleEdit = (enseignant) => {
        console.log("Editing Enseignant:", enseignant);
        setEditingId(enseignant.id);
        setTypeEnseignant(enseignant.typeEnseignant);
        setFormData({
            nom: enseignant.nom,
            prenom: enseignant.prenom,
            emailProfessionnel: enseignant.emailProfessionnel,
            specialite: enseignant.specialite,
            grade: enseignant.grade,
            numeroRecrutement: enseignant.numeroRecrutement || '',
            dateRecrutement: enseignant.dateRecrutement ? enseignant.dateRecrutement.split('T')[0] : '',
            tauxHoraire: enseignant.tauxHoraire || '',
            heuresMax: enseignant.heuresMax || 0
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submitting Enseignant form. Mode:", editingId ? "Update" : "Create", "Type:", typeEnseignant, "Data:", formData);

        // Validation frontend
        if (!formData.nom.trim() || !formData.prenom.trim() || !formData.emailProfessionnel.trim()) {
            alert("❌ Veuillez remplir le nom, le prénom et l'email professionnel.");
            return;
        }

        try {
            const dataToSend = { ...formData };
            if (typeEnseignant === 'VACATAIRE') {
                dataToSend.tauxHoraire = formData.tauxHoraire ? parseFloat(formData.tauxHoraire) : null;
                dataToSend.heuresMax = formData.heuresMax ? parseFloat(formData.heuresMax) : 0;
            } else {
                // Pour PER, on s'assure que les dates sont propres
                if (!dataToSend.dateRecrutement) delete dataToSend.dateRecrutement;
            }

            if (editingId) {
                console.log("Updating Enseignant ID:", editingId);
                if (typeEnseignant === 'PER') {
                    await EnseignantService.updatePER(editingId, dataToSend);
                } else {
                    await EnseignantService.updateVacataire(editingId, dataToSend);
                }
                console.log("Update success");
                alert("✅ Enseignant mis à jour avec succès !");
            } else {
                console.log("Creating new Enseignant");
                if (typeEnseignant === 'PER') {
                    await EnseignantService.createPER(dataToSend);
                } else {
                    await EnseignantService.createVacataire(dataToSend);
                }
                console.log("Create success");
                alert("✅ Enseignant créé avec succès !");
            }
            resetForm();
            fetchEnseignants();
        } catch (err) {
            console.error("Save error:", err);
            const message = err.response?.data?.message || "Erreur lors de l'enregistrement de l'enseignant.";
            alert("❌ " + message);
            setError(message);
        }
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Corps Enseignant</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les professeurs, leurs statuts et leurs comptes.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn" style={{ backgroundColor: filterArchive ? 'var(--warning)' : 'var(--bg-card)', color: filterArchive ? 'white' : 'var(--text-main)' }} onClick={() => setFilterArchive(!filterArchive)}>
                        <Archive size={20} /> {filterArchive ? "Voir Actifs" : "Voir Archivés"}
                    </button>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={20} /> Nouvel Enseignant
                    </button>
                </div>
            </div>

            <div className="card" style={{ padding: '0' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <div className="modern-search-wrapper" style={{ flex: 2 }}>
                        <input
                            type="text"
                            className="modern-search-bar"
                            placeholder="Rechercher par nom, prénom ou matricule..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && fetchEnseignants()}
                        />
                        <Search size={22} className="modern-search-icon" />
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <select
                            className="modern-select"
                            value={selectedGrade}
                            onChange={(e) => setSelectedGrade(e.target.value)}
                        >
                            <option value="">Tous les grades</option>
                            {grades.map(g => (
                                <option key={g} value={g}>{g.replace(/_/g, ' ')}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <select
                            className="modern-select"
                            value={selectedSpecialite}
                            onChange={(e) => setSelectedSpecialite(e.target.value)}
                        >
                            <option value="">Toutes spécialités</option>
                            {[...new Set(enseignants.map(e => e.specialite).filter(s => s))].map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                        <select
                            className="modern-select"
                            value={selectedActif}
                            onChange={(e) => setSelectedActif(e.target.value)}
                        >
                            <option value="">Tous statuts</option>
                            <option value="true">Actifs uniquement</option>
                            <option value="false">Inactifs uniquement</option>
                        </select>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Matricule</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Nom Complet</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'left' }}>Spécialité / Grade</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>Statut</th>
                                <th style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                            ) : enseignants.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Aucun enseignant trouvé.</td></tr>
                            ) : enseignants.map(e => (
                                <tr key={e.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '700', color: 'var(--uasz-green)' }}>
                                            <Hash size={14} /> {e.matricule}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ fontWeight: '600' }}>{e.prenom} {e.nom}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                            <Mail size={12} /> {e.emailProfessionnel}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem' }}>
                                        <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column' }}>
                                            <span>{e.specialite}</span>
                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--uasz-green-light)' }}>
                                                {e.grade?.replace(/_/g, ' ')} ({e.typeEnseignant})
                                            </span>
                                            {e.typeEnseignant === 'VACATAIRE' && (
                                                <span style={{ fontSize: '0.75rem', color: 'var(--info)', fontWeight: 'bold' }}>
                                                    {e.heuresMax || 0}h planifiées
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                                        <span style={{
                                            padding: '4px 10px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: '700',
                                            backgroundColor: e.estActif ? '#dcfce7' : '#fee2e2',
                                            color: e.estActif ? '#166534' : '#991b1b'
                                        }}>
                                            {e.estActif ? "Actif" : "Inactif"}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--info)' }} onClick={() => handleManageAccount(e.emailProfessionnel)} title="Gérer le compte"><UserCheck size={18} /></button>
                                            <button className="btn" style={{ padding: '6px', color: e.estActif ? 'var(--warning)' : 'var(--uasz-green)' }} onClick={() => handleToggleActif(e.id)} title={e.estActif ? "Désactiver" : "Activer"}>
                                                <Power size={18} />
                                            </button>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--uasz-green)' }} onClick={() => handleEdit(e)} title="Modifier"><Edit size={18} /></button>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--warning)' }} onClick={() => handleArchive(e.id, e.estArchive)} title={e.estArchive ? "Désarchiver" : "Archiver"}><Archive size={18} /></button>
                                            <button className="btn" style={{ padding: '6px', color: 'var(--danger)' }} onClick={() => handleDelete(e.id, `${e.prenom} ${e.nom}`)} title="Supprimer">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de création */}
            <Modal
                isOpen={showModal}
                onClose={resetForm}
                title={editingId ? "Modifier l'Enseignant" : "Nouveau Membre Enseignant"}
                footer={(
                    <>
                        <button type="button" className="btn btn-secondary" onClick={resetForm}>Annuler</button>
                        <button type="submit" form="enseignant-form" className="btn btn-primary">{editingId ? "Mettre à jour" : "Créer l'Enseignant"}</button>
                    </>
                )}
            >
                <form id="enseignant-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="modern-label">Type d'Enseignant</label>
                        <select
                            className="modern-select"
                            value={typeEnseignant}
                            onChange={(e) => setTypeEnseignant(e.target.value)}
                            style={{ backgroundColor: 'var(--bg-main)', fontWeight: 'bold', color: 'var(--uasz-green)' }}
                        >
                            <option value="PER">PER (Titulaire)</option>
                            <option value="VACATAIRE">Vacataire</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="modern-label">Prénom</label>
                            <input type="text" name="prenom" className="modern-input" value={formData.prenom} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="modern-label">Nom</label>
                            <input type="text" name="nom" className="modern-input" value={formData.nom} onChange={handleInputChange} required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Email Professionnel</label>
                        <input type="email" name="emailProfessionnel" className="modern-input" value={formData.emailProfessionnel} onChange={handleInputChange} required />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="modern-label">Spécialité</label>
                            <input type="text" name="specialite" className="modern-input" value={formData.specialite} onChange={handleInputChange} required />
                        </div>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label className="modern-label">Grade</label>
                            <select name="grade" className="modern-select" value={formData.grade} onChange={handleInputChange}>
                                {grades.map(g => <option key={g} value={g}>{g.replace(/_/g, ' ')}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Champs spécifiques */}
                    <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '15px', borderLeft: '4px solid var(--uasz-green)', marginTop: '1rem' }}>
                        <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Informations Statutaires</h4>
                        {typeEnseignant === 'PER' ? (
                            <div className="form-group">
                                <label className="modern-label">Date de Recrutement</label>
                                <input type="date" name="dateRecrutement" className="modern-input" value={formData.dateRecrutement} onChange={handleInputChange} required />
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="modern-label">Taux Horaire</label>
                                    <input type="number" name="tauxHoraire" className="modern-input" value={formData.tauxHoraire} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label className="modern-label">Heures Planifiées</label>
                                    <input type="number" step="0.5" name="heuresMax" className="modern-input" value={formData.heuresMax} onChange={handleInputChange} required />
                                </div>
                            </div>
                        )}
                    </div>
                </form>
            </Modal>

        </div>
    );
};

export default EnseignantPage;
