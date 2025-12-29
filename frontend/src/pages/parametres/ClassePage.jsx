import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Users, GraduationCap, Edit2 } from 'lucide-react';
import ParametresService from '../../services/ParametresService';
import Modal from '../../components/common/Modal';

const ClassePage = () => {
    const [classes, setClasses] = useState([]);
    const [formations, setFormations] = useState([]);
    const [niveaux, setNiveaux] = useState([]);
    const [semestres, setSemestres] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFormation, setSelectedFormation] = useState('');
    const [selectedNiveau, setSelectedNiveau] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newClasse, setNewClasse] = useState({ nom: '', formationId: '', semestreId: '', effectif: 0, nombreGroupes: 1, typePlanning: 'HEBDOMADAIRE' });
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, [searchTerm, selectedFormation, selectedNiveau]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [classRes, formRes, nivRes, semRes] = await Promise.all([
                ParametresService.searchClasses(searchTerm, selectedFormation || null, selectedNiveau || null),
                ParametresService.getAllFormations(),
                ParametresService.getAllNiveaux(),
                ParametresService.getAllSemestres()
            ]);
            setClasses(classRes.data);
            setFormations(formRes.data);
            setNiveaux(nivRes.data);
            setSemestres(semRes.data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des données.");
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (classe) => {
        console.log("Editing Classe:", classe);
        setNewClasse({
            id: classe.id,
            nom: classe.nom,
            formationId: classe.formation?.id?.toString() || '',
            semestreIds: classe.semestres?.map(s => s.id) || [],
            effectif: classe.effectif || 0,
            nombreGroupes: classe.nombreGroupes || classe.groupes?.length || 0,
            typePlanning: classe.typePlanning || 'HEBDOMADAIRE'
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        console.log("Attempting delete for Classe ID:", id);
        if (!id) {
            alert("❌ Erreur: ID manquant pour la suppression");
            return;
        }

        if (window.confirm("Voulez-vous vraiment supprimer cette classe ? Cela supprimera également tous les groupes associés.")) {
            try {
                await ParametresService.deleteClasse(id);
                console.log("Delete successful");
                alert("✅ Classe supprimée avec succès !");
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
        console.log("Saving Classe. Current Status:", newClasse);

        try {
            const formation = formations.find(f => f.id === parseInt(newClasse.formationId));
            // Automatiquement associer les semestres de la formation
            const formationSemestres = semestres.filter(s => s.formation?.id === formation?.id);

            const dataToSave = {
                nom: newClasse.nom,
                effectif: parseInt(newClasse.effectif || 0),
                nombreGroupes: parseInt(newClasse.nombreGroupes || 1),
                typePlanning: newClasse.typePlanning,
                formation: formation,
                semestres: formationSemestres
            };

            if (newClasse.id) {
                console.log("Updating existing Classe with ID:", newClasse.id);
                if (!newClasse.id || newClasse.id === 'undefined') {
                    throw new Error("ID invalide pour la mise à jour");
                }
                await ParametresService.updateClasse(newClasse.id, dataToSave, newClasse.nombreGroupes);
                console.log("Update success");
            } else {
                console.log("Creating new Classe");
                await ParametresService.createClasse(dataToSave, newClasse.nombreGroupes);
            }

            fetchData();
            setIsModalOpen(false);
            setNewClasse({ nom: '', formationId: '', effectif: 0, nombreGroupes: 1, typePlanning: 'HEBDOMADAIRE' });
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
                    <h1 style={{ fontSize: '1.8rem' }}>Classes & Groupes</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Gérez les sections et leurs répartitions en groupes.</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setNewClasse({ nom: '', formationId: '', effectif: 0, nombreGroupes: 1, typePlanning: 'HEBDOMADAIRE' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouvelle Classe
                </button>
            </div>

            <div className="card" style={{ marginBottom: '2rem', padding: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div className="modern-search-wrapper" style={{ flex: 2 }}>
                    <input
                        type="text"
                        className="modern-search-bar"
                        placeholder="Rechercher par nom..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search size={22} className="modern-search-icon" />
                </div>
                <div style={{ flex: 1, minWidth: '150px' }}>
                    <select
                        className="modern-select"
                        value={selectedNiveau}
                        onChange={(e) => setSelectedNiveau(e.target.value)}
                    >
                        <option value="">Tous les niveaux</option>
                        {niveaux.map(n => (
                            <option key={n.id} value={n.id}>{n.libelle}</option>
                        ))}
                    </select>
                </div>
                <div style={{ flex: 1, minWidth: '150px' }}>
                    <select
                        className="modern-select"
                        value={selectedFormation}
                        onChange={(e) => setSelectedFormation(e.target.value)}
                    >
                        <option value="">Toutes formations</option>
                        {formations
                            .filter(f => !selectedNiveau || f.niveau?.id === parseInt(selectedNiveau))
                            .map(f => (
                                <option key={f.id} value={f.id}>{f.nom || f.code}</option>
                            ))}
                    </select>
                </div>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <p>Chargement...</p>
                ) : classes.map(classe => (
                    <div key={classe.id} className="card fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ backgroundColor: 'var(--uasz-green-light)', color: 'white', padding: '10px', borderRadius: '12px' }}>
                                    <GraduationCap size={24} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{classe.nom}</h3>
                                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            {classe.formation?.nom} - {classe.semestres?.map(s => s.libelle).join(' & ') || 'Sans semestre'}
                                        </span>
                                        <span style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '10px', backgroundColor: '#e2e8f0', fontWeight: 'bold' }}>
                                            {classe.typePlanning}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '5px' }}>
                                <button className="btn" style={{ padding: '5px', color: 'var(--info)', backgroundColor: 'transparent' }} onClick={() => handleEdit(classe)} title="Modifier">
                                    <Edit2 size={18} />
                                </button>
                                <button className="btn" style={{ padding: '5px', color: 'var(--danger)', backgroundColor: 'transparent' }} onClick={() => handleDelete(classe.id)} title="Supprimer">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                            <div style={{ flex: 1, textAlign: 'center' }}>
                                <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--uasz-green)' }}>{classe.effectif}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Étudiants</div>
                            </div>
                            <div style={{ width: '1px', backgroundColor: 'var(--border-light)' }}></div>
                            <div style={{ flex: 1, textAlign: 'center' }}>
                                <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--uasz-accent)' }}>{classe.nombreGroupes || classe.groupes?.length || 0}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Groupes</div>
                            </div>
                        </div>

                        <div style={{ backgroundColor: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: '600', marginBottom: '5px' }}>Groupes associés :</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                                {classe.groupes?.map(g => (
                                    <span key={g.id} style={{ fontSize: '0.75rem', backgroundColor: 'white', border: '1px solid var(--border-light)', padding: '2px 8px', borderRadius: '20px' }}>
                                        {g.nom}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal de création/édition */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={newClasse.id ? 'Modifier la Classe' : 'Nouvelle Classe'}
                footer={(
                    <>
                        <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button type="submit" form="classe-form" className="btn btn-primary" style={{ flex: 1 }}>{newClasse.id ? 'Enregistrer' : 'Créer la Classe'}</button>
                    </>
                )}
            >
                <form id="classe-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="modern-label">Nom de la classe</label>
                        <input required type="text" className="modern-input" placeholder="ex: L1 Informatique A" value={newClasse.nom} onChange={e => setNewClasse({ ...newClasse, nom: e.target.value })} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="modern-label">Formation</label>
                            <select required className="modern-select" value={newClasse.formationId} onChange={e => setNewClasse({ ...newClasse, formationId: e.target.value })}>
                                <option value="">Sélectionner...</option>
                                {formations.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Semestres (Auto-sélectionnés)</label>
                            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                {semestres
                                    .filter(s => s.formation?.id === parseInt(newClasse.formationId))
                                    .map(s => (
                                        <span key={s.id} style={{ fontSize: '0.75rem', backgroundColor: 'var(--uasz-green-light)', color: 'white', padding: '4px 10px', borderRadius: '4px' }}>
                                            {s.libelle}
                                        </span>
                                    ))
                                }
                                {semestres.filter(s => s.formation?.id === parseInt(newClasse.formationId)).length === 0 && (
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Aucun semestre lié à cette formation.</span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="modern-label">Effectif total</label>
                            <input type="number" required className="modern-input" value={newClasse.effectif} onChange={e => setNewClasse({ ...newClasse, effectif: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Nombre de groupes</label>
                            <input type="number" required min="1" className="modern-input" value={newClasse.nombreGroupes} onChange={e => setNewClasse({ ...newClasse, nombreGroupes: e.target.value })} />
                        </div>
                    </div>
                    {newClasse.id && (
                        <div style={{ fontSize: '0.8rem', color: '#d97706', marginBottom: '1rem', backgroundColor: '#fffbeb', padding: '0.5rem', borderRadius: '4px' }}>
                            ⚠️ Modifier le nombre de groupes peut entraîner la suppression ou la création automatique de groupes.
                        </div>
                    )}
                    <div className="form-group">
                        <label className="modern-label">Type d'Emploi du Temps</label>
                        <select required className="modern-select" value={newClasse.typePlanning} onChange={e => setNewClasse({ ...newClasse, typePlanning: e.target.value })}>
                            <option value="HEBDOMADAIRE">Hebdomadaire (Change par semaine)</option>
                            <option value="FIXE">Fixe (Même chaque semaine)</option>
                        </select>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default ClassePage;
