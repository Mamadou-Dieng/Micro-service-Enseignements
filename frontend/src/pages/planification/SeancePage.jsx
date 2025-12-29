import React, { useState, useEffect } from 'react';
import { Search, Calendar, Clock, MapPin, MoreVertical, Plus } from 'lucide-react';
import PlanificationService from '../../services/PlanificationService';
import InfrastructureService from '../../services/InfrastructureService';
import EnseignantService from '../../services/EnseignantService';
import ParametresService from '../../services/ParametresService';
import PedagogiqueService from '../../services/PedagogiqueService';

const SeancePage = () => {
    const [seances, setSeances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [resources, setResources] = useState({
        salles: [],
        enseignants: [],
        groupes: [],
        classes: [],
        enseignements: [],
        ecs: []
    });

    useEffect(() => {
        fetchSeances();
    }, []);

    const fetchSeances = async () => {
        try {
            setLoading(true);
            const [seancesRes, sallesRes, ensRes, groupRes, enseignementRes, ecRes] = await Promise.all([
                PlanificationService.getAllSeances(),
                InfrastructureService.getAllSalles(),
                EnseignantService.getAllEnseignants(),
                ParametresService.getAllGroupes(),
                PedagogiqueService.getAllEnseignements(),
                ParametresService.getAllECs()
            ]);

            const allSeances = seancesRes?.data || [];
            const allSalles = sallesRes?.data || [];
            const allEns = ensRes?.data || [];
            const allGroups = groupRes?.data || [];
            const allEnseignements = enseignementRes?.data || [];
            const allEcs = ecRes?.data || [];

            const enriched = allSeances.map(s => {
                const salle = allSalles.find(item => item.id === s.salleId);
                const enseignant = allEns.find(item => item.id === s.enseignantId);
                const groupe = allGroups.find(item => item.id === s.groupeId);
                const enseignement = allEnseignements.find(item => item.id === s.enseignementId);
                const ec = allEcs.find(item => item.id === enseignement?.ecId);
                return { ...s, salle, enseignant, groupe, enseignement, ec };
            });

            setSeances(enriched);
            setResources(prev => ({ ...prev, enseignements: allEnseignements, ecs: allEcs }));
        } catch (err) {
            console.error(err);
            setSeances([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchResources = async () => {
        try {
            const [sallesRes, ensRes, groupesRes, classesRes, ensgRes, ecRes] = await Promise.all([
                InfrastructureService.getAllSalles(),
                EnseignantService.getAllEnseignants(),
                ParametresService.getAllGroupes(),
                ParametresService.getAllClasses(),
                PedagogiqueService.getAllEnseignements(),
                ParametresService.getAllECs()
            ]);
            setResources({
                salles: sallesRes?.data || [],
                enseignants: ensRes?.data || [],
                groupes: groupesRes.data || [],
                classes: classesRes.data || [],
                enseignements: ensgRes.data || [],
                ecs: ecRes.data || []
            });
        } catch (error) {
            console.error("Erreur chargement ressources:", error);
        }
    };

    // State pour la modale et le formulaire
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        jourSemaine: 'LUNDI',
        date: '',
        heureDebut: '',
        heureFin: '',
        salleId: '',
        enseignantId: '',
        groupeId: '',
        classeId: '',
        enseignementId: '',
        typeSeance: 'CM'
    });
    const [editingSeance, setEditingSeance] = useState(null);

    useEffect(() => {
        if (showModal) fetchResources();
    }, [showModal]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name === 'enseignementId' && value) {
            const ens = resources.enseignements.find(e => e.id.toString() === value);
            if (ens) {
                setFormData(prev => ({
                    ...prev,
                    [name]: value,
                    classeId: ens.classeId || '',
                    groupeId: ens.groupeId || ''
                }));
                return;
            }
        }

        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const dayMap = {
                'LUNDI': 1, 'MARDI': 2, 'MERCREDI': 3, 'JEUDI': 4,
                'VENDREDI': 5, 'SAMEDI': 6, 'DIMANCHE': 7
            };

            const payload = {
                ...formData,
                jourSemaine: formData.date ? null : dayMap[formData.jourSemaine],
                date: formData.date || null,
                salleId: formData.salleId ? parseInt(formData.salleId) : null,
                enseignantId: formData.enseignantId ? parseInt(formData.enseignantId) : null,
                groupeId: (formData.groupeId && formData.groupeId !== 'CLASS') ? parseInt(formData.groupeId) : null,
                classeId: formData.classeId ? parseInt(formData.classeId) : null,
                enseignementId: formData.enseignementId ? parseInt(formData.enseignementId) : null
            };

            if (editingSeance) {
                await PlanificationService.updateSeance(editingSeance.id, payload);
                alert("✅ Séance mise à jour !");
            } else {
                await PlanificationService.createSeance(payload);
                alert("✅ Séance planifiée !");
            }

            setShowModal(false);
            setEditingSeance(null);
            setFormData({
                jourSemaine: 'LUNDI', date: '', heureDebut: '', heureFin: '',
                salleId: '', enseignantId: '', groupeId: '', classeId: '',
                enseignementId: '', typeSeance: 'CM'
            });
            fetchSeances();
        } catch (err) {
            console.error("Erreur:", err.response?.data);
            alert(`❌ ${err.response?.data?.message || "Erreur lors de l'enregistrement."}`);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Supprimer cette séance ?")) {
            try {
                await PlanificationService.deleteSeance(id);
                setSeances(seances.filter(s => s.id !== id));
            } catch (err) {
                alert("Erreur suppression");
            }
        }
    };

    const handleEdit = (s) => {
        const reverseDayMap = { 1: 'LUNDI', 2: 'MARDI', 3: 'MERCREDI', 4: 'JEUDI', 5: 'VENDREDI', 6: 'SAMEDI', 7: 'DIMANCHE' };
        setEditingSeance(s);
        setFormData({
            jourSemaine: s.jourSemaine ? reverseDayMap[s.jourSemaine] : 'LUNDI',
            date: s.date || '',
            heureDebut: s.heureDebut || '',
            heureFin: s.heureFin || '',
            salleId: s.salleId || '',
            enseignantId: s.enseignantId || '',
            groupeId: s.groupeId || (s.enseignement?.classeId ? 'CLASS' : ''),
            classeId: s.classeId || '',
            enseignementId: s.enseignementId || '',
            typeSeance: s.typeSeance || 'CM'
        });
        setShowModal(true);
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem' }}>Séances de Cours</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Liste de toutes les séances planifiées (Hebdomadaires et Fixes).</p>
                </div>
                <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => { setEditingSeance(null); setFormData({ jourSemaine: 'LUNDI', date: '', heureDebut: '', heureFin: '', salleId: '', enseignantId: '', groupeId: '', classeId: '', enseignementId: '', typeSeance: 'CM' }); setShowModal(true); }}>
                    <Plus size={20} /> Nouvelle Séance
                </button>
            </div>

            <div className="card" style={{ padding: '0' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
                    <div style={{ position: 'relative' }}>
                        <Search style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                        <input type="text" placeholder="Rechercher une séance..." className="modern-input" style={{ paddingLeft: '45px' }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Date / Jour</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Horaire</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Salle</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Détails</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Chargement...</td></tr>
                            ) : seances.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>Aucune séance trouvée.</td></tr>
                            ) : seances.map(s => (
                                <tr key={s.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Calendar size={16} className="text-primary" />
                                            {s.date ? new Date(s.date).toLocaleDateString() : `Jour ${s.jourSemaine}`}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Clock size={16} className="text-warning" />
                                            {s.heureDebut} - {s.heureFin}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <MapPin size={16} className="text-success" />
                                            {s.salle ? (
                                                <span>{s.salle.batiment?.nom} {s.salle.numero}</span>
                                            ) : (
                                                <span>Salle #{s.salleId}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: '600', color: s.enseignant ? 'inherit' : 'var(--danger)' }}>
                                            {s.enseignant ? `${s.enseignant.prenom} ${s.enseignant.nom}` : "N/A (En attente)"}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', fontWeight: '500', color: 'var(--uasz-green)' }}>
                                            {s.ec?.libelle} ({s.typeSeance || '?'})
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {s.groupe ? `${s.groupe.nom}` : (s.enseignement?.classeId ? "Classe entière" : `Groupe #${s.groupeId}`)}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                            <button className="btn" style={{ padding: '5px', color: 'var(--uasz-green)' }} onClick={() => handleEdit(s)}>
                                                <MoreVertical size={18} />
                                            </button>
                                            <button className="btn" style={{ padding: '5px', color: 'var(--danger)' }} onClick={() => handleDelete(s.id)}>
                                                &times;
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
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingSeance ? 'Modifier la Séance' : 'Planifier une Séance'}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-row">
                                    <div className="form-group half">
                                        <label>Date (si hebdomadaire)</label>
                                        <input type="date" name="date" className="form-control" value={formData.date} onChange={handleInputChange} />
                                    </div>
                                    <div className="form-group half">
                                        <label>Jour (si fixe)</label>
                                        <select name="jourSemaine" className="form-control" value={formData.jourSemaine} onChange={handleInputChange} disabled={formData.date !== ''}>
                                            <option value="LUNDI">Lundi</option>
                                            <option value="MARDI">Mardi</option>
                                            <option value="MERCREDI">Mercredi</option>
                                            <option value="JEUDI">Jeudi</option>
                                            <option value="VENDREDI">Vendredi</option>
                                            <option value="SAMEDI">Samedi</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Enseignement (EC / Classe / Groupe)</label>
                                    <select name="enseignementId" className="form-control" value={formData.enseignementId} onChange={handleInputChange} required>
                                        <option value="">Sélectionner l'enseignement...</option>
                                        {resources.enseignements.map(e => {
                                            const ec = resources.ecs.find(item => item.id === e.ecId);
                                            return (
                                                <option key={e.id} value={e.id}>
                                                    {ec?.libelle} - {e.classeId ? 'Classe' : 'Groupe'}
                                                </option>
                                            );
                                        })}
                                    </select>
                                </div>
                                <div className="form-row">
                                    <div className="form-group half">
                                        <label>Type de séance</label>
                                        <select name="typeSeance" className="form-control" value={formData.typeSeance} onChange={handleInputChange} required>
                                            <option value="CM">CM</option>
                                            <option value="TD">TD</option>
                                            <option value="TP">TP</option>
                                        </select>
                                    </div>
                                    <div className="form-group half">
                                        <label>Enseignant (Optionnel)</label>
                                        <select name="enseignantId" className="form-control" value={formData.enseignantId} onChange={handleInputChange}>
                                            <option value="">N/A (Sera auto-assigné)</option>
                                            {resources.enseignants.map(ens => (
                                                <option key={ens.id} value={ens.id}>
                                                    {ens.prenom} {ens.nom}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-row">
                                    <div className="form-group half">
                                        <label>Heure Début</label>
                                        <input type="time" name="heureDebut" className="form-control" value={formData.heureDebut} onChange={handleInputChange} required />
                                    </div>
                                    <div className="form-group half">
                                        <label>Heure Fin</label>
                                        <input type="time" name="heureFin" className="form-control" value={formData.heureFin} onChange={handleInputChange} required />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Salle</label>
                                    <select name="salleId" className="form-control" value={formData.salleId} onChange={handleInputChange} required>
                                        <option value="">Sélectionner une salle...</option>
                                        {resources.salles.map(s => (
                                            <option key={s.id} value={s.id}>
                                                {s.batiment ? `${s.batiment.nom} ` : ''}{s.numero} ({s.capacite} pl.)
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-row">
                                    <div className="form-group half">
                                        <label>Groupe</label>
                                        <select name="groupeId" className="form-control" value={formData.groupeId} onChange={handleInputChange} required>
                                            <option value="">Sélectionner un groupe</option>
                                            <option value="CLASS" style={{ fontWeight: 'bold', color: 'var(--uasz-green)' }}>★ Toute la classe (CM)</option>
                                            {resources.groupes.map(g => (
                                                <option key={g.id} value={g.id}>{g.nom} ({g.classe?.nom})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group half">
                                        <label>Classe (Optionnel)</label>
                                        <select name="classeId" className="form-control" value={formData.classeId} onChange={handleInputChange}>
                                            <option value="">Sélectionner une classe</option>
                                            {resources.classes.map(c => (
                                                <option key={c.id} value={c.id}>{c.nom}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="info-box">
                                    <p>⚠️ Assurez-vous que l'enseignant et la salle sont disponibles sur ce créneau.</p>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                                <button type="submit" className="btn btn-primary">{editingSeance ? 'Mettre à jour' : 'Planifier'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style dangerouslySetInnerHTML={{
                __html: `
                .modal-overlay {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;
                }
                .modal-content {
                    background: white; padding: 0; border-radius: 12px; width: 90%; max-width: 500px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.2); animation: slideUp 0.3s ease;
                }
                .modal-header {
                    padding: 1.5rem; border-bottom: 1px solid var(--border-light); display: flex; justify-content: space-between; align-items: center;
                }
                .modal-body { padding: 1.5rem; }
                .modal-footer {
                    padding: 1rem 1.5rem; border-top: 1px solid var(--border-light); display: flex; justify-content: flex-end; gap: 1rem; background: var(--bg-main); border-radius: 0 0 12px 12px;
                }
                .form-group { margin-bottom: 1rem; }
                .form-row { display: flex; gap: 1rem; }
                .half { flex: 1; }
                .form-control {
                    width: 100%; padding: 0.75rem; border: 1px solid var(--border-light); border-radius: 8px; font-size: 0.9rem;
                }
                .info-box {
                    background: #fffbeb; border: 1px solid #fcd34d; color: #92400e; padding: 1rem; border-radius: 8px; font-size: 0.85rem; margin-top: 1rem;
                }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            `}} />
        </div>
    );
};

export default SeancePage;
