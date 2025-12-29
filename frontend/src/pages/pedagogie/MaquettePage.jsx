import React, { useState, useEffect } from 'react';
import { Plus, Search, FileText, CheckCircle, XCircle, Settings, Layout, Layers, ChevronLeft, Book, Info, X } from 'lucide-react';
import PedagogiqueService from '../../services/PedagogiqueService';
import ParametresService from '../../services/ParametresService';
import EnseignantService from '../../services/EnseignantService';
import AuthService from '../../services/AuthService';

const MaquettePage = () => {
    const [maquettes, setMaquettes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMaquette, setSelectedMaquette] = useState(null);
    const [maquetteDetails, setMaquetteDetails] = useState([]);
    const [allRepartitions, setAllRepartitions] = useState([]);
    const [allEnseignements, setAllEnseignements] = useState([]);
    const [allClasses, setAllClasses] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [semestres, setSemestres] = useState([]);
    const [error, setError] = useState(null);
    const user = AuthService.getCurrentUser();
    const isEtudiant = user?.role === 'ETUDIANT';
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'CHEF_DEPARTEMENT';

    useEffect(() => {
        fetchMaquettes();
    }, []);

    const fetchMaquettes = async () => {
        try {
            setLoading(true);
            let response = await PedagogiqueService.getAllMaquettes();
            let data = response.data;

            // Enrich maquettes with formation details
            const formationsRes = await ParametresService.getAllFormations();
            const allFormations = formationsRes.data;
            setFormations(allFormations); // Keep this state updated too

            data = data.map(m => ({
                ...m,
                formation: allFormations.find(f => f.id === m.formationId)
            }));

            if (isEtudiant) {
                console.log('🎓 ÉTUDIANT DÉTECTÉ - Début du filtrage des maquettes');
                console.log('User ID:', user.id);
                console.log('Maquettes avant filtrage:', data);

                try {
                    const etudiantRes = await ParametresService.getEtudiantByUserId(user.id);
                    console.log('Réponse getEtudiantByUserId:', etudiantRes);
                    const etudiant = etudiantRes.data;
                    console.log('Données étudiant:', etudiant);

                    if (etudiant && etudiant.classe && etudiant.classe.formation) {
                        console.log('✅ Étudiant avec classe et formation trouvé');
                        console.log('Formation ID de l\'étudiant:', etudiant.classe.formation.id);
                        console.log('Formation nom:', etudiant.classe.formation.nom);

                        const beforeFilter = data.length;
                        data = data.filter(m => {
                            console.log(`Comparaison: maquette.formationId (${m.formationId}) === etudiant.formation.id (${etudiant.classe.formation.id})`);
                            return m.formationId === etudiant.classe.formation.id;
                        });
                        console.log(`Maquettes après filtrage: ${data.length} (avant: ${beforeFilter})`);
                    } else {
                        console.warn('⚠️ Étudiant sans classe ou formation');
                        console.log('etudiant:', etudiant);
                        console.log('etudiant.classe:', etudiant?.classe);
                        console.log('etudiant.classe.formation:', etudiant?.classe?.formation);
                    }
                } catch (error) {
                    console.error('❌ Erreur lors de la récupération de l\'étudiant:', error);
                }
            } else if (user?.role === 'ENSEIGNANT') {
                // ... (rest of logic)
                const repRes = await PedagogiqueService.getRepartitionsByEnseignant(user.id);
                // On récupère les IDs d'enseignements
                const reparts = repRes.data;
                const eIds = reparts.map(r => r.enseignementId);

                // On récupère les enseignements pour avoir les classes
                const ensRes = await PedagogiqueService.getAllEnseignements();
                const myEnseignements = ensRes.data.filter(e => eIds.includes(e.id));
                const classeIds = myEnseignements.map(e => e.classeId);

                // On récupère les classes pour avoir les formations
                const classesRes = await ParametresService.getAllClasses();
                const myClasses = classesRes.data.filter(c => classeIds.includes(c.id));
                const formationIds = myClasses.map(c => c.formation?.id).filter(id => id);

                if (formationIds.length > 0) {
                    data = data.filter(m => formationIds.includes(m.formationId));
                }
            }

            setMaquettes(data);
            setError(null);
        } catch (err) {
            setError("Erreur lors du chargement des maquettes.");
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = async (maquette) => {
        try {
            setLoading(true);
            setSelectedMaquette(maquette);

            // Récupération des données pour le calcul de complétude et affichage des enseignants
            const [ueRes, repRes, ensRes, classesRes, voeuxRes, enseignantsRes] = await Promise.all([
                ParametresService.getAllUEs(),
                PedagogiqueService.getAllRepartitions(),
                PedagogiqueService.getAllEnseignements(),
                ParametresService.getAllClasses(),
                PedagogiqueService.getAllVoeux(),
                EnseignantService.getAllEnseignants()
            ]);

            setAllRepartitions(repRes.data);
            setAllEnseignements(ensRes.data);
            setAllClasses(classesRes.data);

            // Stocker les voeux et enseignants pour affichage
            const voeux = voeuxRes.data;
            const enseignants = enseignantsRes.data;

            // Filtrage par formation et semestres associés à la maquette
            const filteredUes = ueRes.data.filter(ue => {
                const ueFormId = ue.formation?.id ? String(ue.formation.id) : null;
                const maqFormId = maquette.formationId ? String(maquette.formationId) : (maquette.formation?.id ? String(maquette.formation.id) : null);

                const ueSemId = ue.semestre?.id ? String(ue.semestre.id) : null;
                const maqSemIds = (maquette.semestreIds || []).map(sid => String(sid));

                return ueFormId === maqFormId && maqSemIds.includes(ueSemId);
            });

            // Enrichir les UE avec les informations des enseignants assignés et calculer les totaux
            const enrichedUes = filteredUes.map(ue => {
                const ecs = ue.ecs || [];
                const totalCredits = ecs.reduce((acc, ec) => acc + (Number(ec.ects) || 0), 0);
                const totalCoefficients = ecs.reduce((acc, ec) => acc + (Number(ec.coefficient) || 0), 0);
                const totalVhcm = ecs.reduce((acc, ec) => acc + (ec.vhcm || 0), 0);
                const totalVhtd = ecs.reduce((acc, ec) => acc + (ec.vhtd || 0), 0);
                const totalVhtp = ecs.reduce((acc, ec) => acc + (ec.vhtp || 0), 0);
                const totalTpe = ecs.reduce((acc, ec) => acc + (ec.tpe || 0), 0);
                const totalCmTdTp = totalVhcm + totalVhtd + totalVhtp;
                const totalHeures = totalCmTdTp + totalTpe;

                return {
                    ...ue,
                    totalCredits,
                    totalCoefficients,
                    totalVhcm,
                    totalVhtd,
                    totalVhtp,
                    totalTpe,
                    totalCmTdTp,
                    totalHeures,
                    ecs: ecs.map(ec => ({
                        ...ec,
                        assignedTeachers: {
                            CM: voeux.find(v => v.ecId === ec.id && v.type === 'CM' && v.statut === 'VALIDE')?.enseignantId,
                            TD: voeux.find(v => v.ecId === ec.id && v.type === 'TD' && v.statut === 'VALIDE')?.enseignantId,
                            TP: voeux.find(v => v.ecId === ec.id && v.type === 'TP' && v.statut === 'VALIDE')?.enseignantId
                        },
                        teachers: enseignants
                    }))
                };
            });

            setMaquetteDetails(enrichedUes);
        } catch (err) {
            setError("Erreur lors du chargement des détails.");
        } finally {
            setLoading(false);
        }
    };

    const [formations, setFormations] = useState([]);
    const [formData, setFormData] = useState({ nom: '', formationId: '', semestreIds: [] });

    useEffect(() => {
        fetchMaquettes();
        fetchFormations();
        fetchSemestres();
    }, []);

    const fetchSemestres = async () => {
        try {
            const response = await ParametresService.getAllSemestres();
            setSemestres(response.data);
        } catch (err) {
            console.error("Erreur chargement semestres", err);
        }
    };

    const fetchFormations = async () => {
        try {
            const response = await ParametresService.getAllFormations();
            setFormations(response.data);
        } catch (err) {
            console.error("Erreur chargement formations", err);
        }
    };

    const handleEdit = (maquette) => {
        setFormData({
            id: maquette.id,
            nom: maquette.nom,
            formationId: maquette.formationId?.toString() || '',
            semestreIds: maquette.semestreIds || []
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Voulez-vous vraiment supprimer cette maquette ? Cette action est irréversible.")) return;
        try {
            await PedagogiqueService.deleteMaquette(id);
            alert("✅ Maquette supprimée avec succès !");
            fetchMaquettes();
        } catch (err) {
            console.error("Erreur suppression:", err);
            alert("❌ Erreur lors de la suppression de la maquette.");
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSemestreToggle = (id) => {
        const currentIds = [...formData.semestreIds];
        const index = currentIds.indexOf(id);
        if (index > -1) {
            currentIds.splice(index, 1);
        } else {
            currentIds.push(id);
        }
        setFormData({ ...formData, semestreIds: currentIds });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submitting Maquette Payload:", formData);

        if (!formData.nom || !formData.formationId) {
            alert("⚠️ Veuillez remplir tous les champs obligatoires (Nom et Formation).");
            return;
        }

        if (!formData.semestreIds || formData.semestreIds.length === 0) {
            alert("⚠️ Veuillez sélectionner au moins un semestre.");
            return;
        }

        try {
            const data = {
                nom: formData.nom,
                formationId: parseInt(formData.formationId),
                semestreIds: formData.semestreIds.map(id => parseInt(id)),
                statut: formData.statut || 'EN_COURS'
            };

            if (formData.id) {
                console.log("Updating existing maquette ID:", formData.id);
                await PedagogiqueService.updateMaquette(formData.id, data);
                alert("✅ Maquette mise à jour avec succès !");
            } else {
                console.log("Creating new maquette");
                await PedagogiqueService.createMaquette(data);
                alert("✅ Maquette créée avec succès !");
            }
            setIsModalOpen(false);
            setFormData({ nom: '', formationId: '', semestreIds: [] });
            fetchMaquettes();
        } catch (err) {
            console.error("Submission Error Details:", err.response?.data || err.message);
            alert("❌ Erreur lors de l'enregistrement: " + (err.response?.data?.message || err.message));
        }
    };

    const handleValidateMaquette = async (id) => {
        if (!window.confirm("Voulez-vous valider cette maquette ? Une fois validée, elle ne pourra plus être modifiée.")) return;
        try {
            await PedagogiqueService.validerMaquette(id);
            alert("✅ Maquette validée avec succès !");
            fetchMaquettes();
        } catch (err) {
            console.error("Erreur validation:", err);
            alert("❌ Erreur lors de la validation de la maquette.");
        }
    };

    if (selectedMaquette) {
        return (
            <div className="fade-in">
                <button
                    onClick={() => setSelectedMaquette(null)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', border: 'none', background: 'none', color: 'var(--uasz-green)', cursor: 'pointer', marginBottom: '1.5rem', fontWeight: 'bold' }}
                >
                    <ChevronLeft size={20} /> Retour aux maquettes
                </button>

                <div className="card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '5px solid var(--uasz-green)' }}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem' }}>Détails : {selectedMaquette.nom}</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Structure complète de la formation {selectedMaquette.formation?.nom}</p>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <span style={{ backgroundColor: selectedMaquette.statut === 'VALIDEE' ? '#dcfce7' : '#fef3c7', color: selectedMaquette.statut === 'VALIDEE' ? '#166534' : '#92400e', padding: '6px 15px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                            {selectedMaquette.statut || 'EN_COURS'}
                        </span>
                        <div style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                            Total Formation: {maquetteDetails.reduce((acc, ue) => acc + (ue.ecs?.reduce((eAcc, ec) => eAcc + (ec.ects || 0), 0) || 0), 0)} ECTS
                        </div>
                    </div>
                </div>

                <div style={{ marginBottom: '2rem', borderBottom: '1px solid #edf2f7', paddingBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.2rem', color: 'var(--uasz-green)' }}>Structure Pédagogique</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Cette vue présente les Unités d'Enseignement regroupées par semestre pour la formation associée.
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
                    {(selectedMaquette.semestreIds || []).map(sid => {
                        const sem = semestres.find(s => String(s.id) === String(sid));
                        if (!sem) return null;
                        const uesInSem = maquetteDetails.filter(ue => String(ue.semestre?.id) === String(sid));

                        // Totals for the semester
                        const totalCreditsSem = uesInSem.reduce((acc, ue) => acc + (ue.totalCredits || 0), 0);
                        const totalCoeffUESem = uesInSem.reduce((acc, ue) => acc + (ue.totalCoefficients || 0), 0);
                        const totalVHTSem = uesInSem.reduce((acc, ue) => acc + (ue.totalHeures || 0), 0);

                        return (
                            <div key={sid} className="semester-container" style={{ marginBottom: '2rem' }}>
                                <div style={{
                                    backgroundColor: 'var(--uasz-green)',
                                    color: 'white',
                                    padding: '12px 20px',
                                    borderRadius: '12px 12px 0 0',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                                }}>
                                    <h2 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--uasz-accent)' }}>
                                        <Layers size={22} /> {sem.libelle} : {sem.nom || 'Semestre'}
                                    </h2>
                                    <div style={{ fontSize: '0.9rem', fontWeight: '500', display: 'flex', gap: '20px' }}>
                                        <span>{totalCreditsSem} Crédits</span>
                                        <span>Coeff: {totalCoeffUESem}</span>
                                        <span>VHT: {totalVHTSem}h</span>
                                    </div>
                                </div>

                                <div style={{
                                    border: '1px solid #e2e8f0',
                                    borderTop: 'none',
                                    borderRadius: '0 0 12px 12px',
                                    backgroundColor: 'white',
                                    padding: '1.5rem',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '2rem'
                                }}>
                                    {uesInSem.length === 0 ? (
                                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                            Aucune UE n'est encore associée à ce semestre.
                                        </div>
                                    ) : uesInSem.map(ue => (
                                        <div key={ue.id} className="ue-block" style={{ border: '1px solid #edf2f7', borderRadius: '8px', overflow: 'hidden' }}>
                                            {/* UE Header / Sub-table Header */}
                                            <div style={{
                                                backgroundColor: '#f8fafc',
                                                padding: '10px 15px',
                                                borderBottom: '2px solid var(--uasz-green-light)',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center'
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                    <span style={{
                                                        backgroundColor: 'var(--uasz-green-light)',
                                                        color: 'white',
                                                        padding: '2px 8px',
                                                        borderRadius: '4px',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold'
                                                    }}>
                                                        {ue.code}
                                                    </span>
                                                    <span style={{ fontWeight: '700', color: 'var(--uasz-green-dark)' }}>{ue.libelle}</span>
                                                </div>
                                                <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem' }}>
                                                    <span title="Crédits ECTS"><b>Crédits:</b> {ue.totalCredits}</span>
                                                    <span title="Coefficient UE"><b>Coeff:</b> {ue.totalCoefficients}</span>
                                                </div>
                                            </div>

                                            {/* EC Table (The "Sub-table") */}
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: '#fff', borderBottom: '1px solid #edf2f7' }}>
                                                        <th style={{ textAlign: 'left', padding: '10px 15px', width: '30%' }}>Élément Constitutif (EC)</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '8%' }}>CM</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '8%' }}>TD</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '8%' }}>TP</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '10%', backgroundColor: '#f0fdf4' }}>CM+TD/TP</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '8%' }}>TPE</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '10%', backgroundColor: '#f0fdf4' }}>VHT</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '8%', borderLeft: '1px solid #edf2f7' }}>Crédits</th>
                                                        <th style={{ textAlign: 'center', padding: '10px', width: '8%' }}>Coeff.</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(ue.ecs || []).map((ec, idx) => (
                                                        <tr key={ec.id} style={{ borderBottom: idx === (ue.ecs.length - 1) ? 'none' : '1px solid #f1f5f9' }}>
                                                            <td style={{ padding: '10px 15px', fontWeight: '500' }}>{ec.libelle}</td>
                                                            <td style={{ textAlign: 'center', padding: '10px' }}>{ec.vhcm || '-'}</td>
                                                            <td style={{ textAlign: 'center', padding: '10px' }}>{ec.vhtd || '-'}</td>
                                                            <td style={{ textAlign: 'center', padding: '10px' }}>{ec.vhtp || '-'}</td>
                                                            <td style={{ textAlign: 'center', padding: '10px', fontWeight: 'bold', backgroundColor: '#f9fafb' }}>
                                                                {(ec.vhcm || 0) + (ec.vhtd || 0) + (ec.vhtp || 0) || '-'}
                                                            </td>
                                                            <td style={{ textAlign: 'center', padding: '10px' }}>{ec.tpe || '-'}</td>
                                                            <td style={{ textAlign: 'center', padding: '10px', fontWeight: 'bold', backgroundColor: '#f9fafb' }}>
                                                                {(ec.vhcm || 0) + (ec.vhtd || 0) + (ec.vhtp || 0) + (ec.tpe || 0) || '-'}
                                                            </td>
                                                            <td style={{ textAlign: 'center', padding: '10px', fontWeight: 'bold', borderLeft: '1px solid #f1f5f9' }}>{ec.ects || 0}</td>
                                                            <td style={{ textAlign: 'center', padding: '10px', fontWeight: 'bold' }}>{ec.coefficient || 0}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                                {/* UE Footer Row for totals */}
                                                <tfoot>
                                                    <tr style={{ backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0', fontWeight: 'bold' }}>
                                                        <td style={{ padding: '10px 15px' }}>Total UE</td>
                                                        <td style={{ textAlign: 'center', padding: '10px' }}>{ue.totalVhcm}</td>
                                                        <td style={{ textAlign: 'center', padding: '10px' }}>{ue.totalVhtd}</td>
                                                        <td style={{ textAlign: 'center', padding: '10px' }}>{ue.totalVhtp}</td>
                                                        <td style={{ textAlign: 'center', padding: '10px', backgroundColor: 'var(--uasz-green-light)', color: 'white' }}>{ue.totalCmTdTp}</td>
                                                        <td style={{ textAlign: 'center', padding: '10px' }}>{ue.totalTpe}</td>
                                                        <td style={{ textAlign: 'center', padding: '10px', backgroundColor: 'var(--uasz-green)', color: 'white' }}>{ue.totalHeures}</td>
                                                        <td style={{ textAlign: 'center', padding: '10px', backgroundColor: '#fef3c7', color: '#92400e' }}>{ue.totalCredits}</td>
                                                        <td style={{ textAlign: 'center', padding: '10px', backgroundColor: '#e0e7ff', color: '#3730a3' }}>{ue.totalCoefficients}</td>
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', color: 'var(--uasz-green-dark)' }}>{isEtudiant ? "Ma Maquette" : "Gestion des Maquettes"}</h1>
                    <p style={{ color: 'var(--text-muted)' }}>{isEtudiant ? "Consultez la structure de votre formation." : "Définissez les structures d'enseignement et les maquettes de cours par formation."}</p>
                </div>
                {isAdmin && (
                    <button className="btn btn-primary" onClick={() => {
                        setFormData({ nom: '', formationId: '', semestreIds: [] });
                        setIsModalOpen(true);
                    }}>
                        <Plus size={20} /> Nouvelle Maquette
                    </button>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                {loading ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem' }}>
                        <div className="loader"></div>
                        <p>Chargement des maquettes...</p>
                    </div>
                ) : maquettes.length === 0 ? (
                    <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem' }}>
                        <Layout size={48} style={{ color: 'var(--border-light)', marginBottom: '1rem' }} />
                        <h3>Aucune maquette configurée</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Commencez par créer une maquette pour une formation spécifique.</p>
                    </div>
                ) : maquettes.map(maquette => (
                    <div key={maquette.id} className="card fade-in hvr-grow" style={{ borderLeft: '5px solid var(--uasz-green)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div style={{ backgroundColor: '#f0fdf4', color: 'var(--uasz-green)', padding: '10px', borderRadius: '12px' }}>
                                <Layers size={24} />
                            </div>
                            <span style={{
                                fontSize: '0.7rem',
                                fontWeight: '700',
                                padding: '4px 8px',
                                borderRadius: '20px',
                                backgroundColor: maquette.statut === 'VALIDEE' ? '#dcfce7' : '#fef3c7',
                                color: maquette.statut === 'VALIDEE' ? '#166534' : '#92400e'
                            }}>
                                {maquette.statut || 'EN_COURS'}
                            </span>
                        </div>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{maquette.nom}</h3>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.8rem' }}>
                            Formation: <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>{maquette.formation?.nom || 'N/A'}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                            {maquette.semestreIds?.map(sid => {
                                const sem = semestres.find(s => s.id === sid);
                                return sem ? (
                                    <span key={sid} style={{ fontSize: '0.7rem', backgroundColor: '#f1f5f9', padding: '2px 8px', borderRadius: '4px' }}>
                                        {sem.libelle}
                                    </span>
                                ) : null;
                            })}
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <button className="btn" style={{ flex: 1, backgroundColor: 'var(--bg-main)', fontSize: '0.85rem' }} onClick={() => handleViewDetails(maquette)}>
                                <Settings size={16} /> Configurer
                            </button>
                            {isAdmin && maquette.statut !== 'VALIDEE' && (
                                <>
                                    <button className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9', color: 'var(--info)', fontSize: '0.85rem' }} onClick={() => handleEdit(maquette)}>
                                        <Layers size={16} /> Modifier
                                    </button>
                                    <button className="btn" style={{ flex: 1, backgroundColor: '#fee2e2', color: 'var(--danger)', fontSize: '0.85rem' }} onClick={() => handleDelete(maquette.id)}>
                                        <XCircle size={16} /> Supprimer
                                    </button>
                                </>
                            )}
                            <button className="btn btn-primary" style={{ flex: 1, fontSize: '0.85rem' }} onClick={() => handleViewDetails(maquette)}>
                                <FileText size={16} /> Détails
                            </button>
                            {isAdmin && maquette.statut !== 'VALIDEE' && (
                                <button
                                    className="btn"
                                    style={{
                                        flex: '1 1 100%',
                                        backgroundColor: 'var(--success)',
                                        color: 'white',
                                        fontSize: '0.85rem',
                                        marginTop: '0.5rem'
                                    }}
                                    onClick={() => handleValidateMaquette(maquette.id)}
                                >
                                    <CheckCircle size={16} /> Valider la Maquette
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal de création */}
            {isModalOpen && (
                <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{formData.id ? 'Modifier la Maquette' : 'Nouvelle Maquette'}</h3>
                            <button className="modal-close" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Nom de la Maquette</label>
                                    <input type="text" name="nom" className="form-control" value={formData.nom} onChange={handleInputChange} required placeholder="Ex: Licence 1 Informatique" />
                                </div>
                                <div className="form-group">
                                    <label>Formation Associée</label>
                                    <select name="formationId" className="form-control" value={formData.formationId} onChange={handleInputChange} required>
                                        <option value="">Sélectionner une formation</option>
                                        {formations.map(f => (
                                            <option key={f.id} value={f.id}>{f.nom}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <label className="modern-label" style={{ marginBottom: 0 }}>Semestres à inclure</label>
                                        {formData.formationId && (
                                            <button
                                                type="button"
                                                className="btn-text"
                                                style={{ fontSize: '0.8rem', color: 'var(--uasz-green)', padding: 0 }}
                                                onClick={() => {
                                                    const formationSemestres = semestres
                                                        .filter(s => s.formation?.id === parseInt(formData.formationId))
                                                        .map(s => s.id);
                                                    setFormData({ ...formData, semestreIds: formationSemestres });
                                                }}
                                            >
                                                Tout sélectionner
                                            </button>
                                        )}
                                    </div>
                                    <div style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                                        gap: '10px',
                                        padding: '12px',
                                        backgroundColor: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '10px',
                                        maxHeight: '200px',
                                        overflowY: 'auto'
                                    }}>
                                        {semestres
                                            .filter(s => !formData.formationId || s.formation?.id === parseInt(formData.formationId))
                                            .map(s => (
                                                <label key={s.id} style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    fontSize: '0.85rem',
                                                    cursor: 'pointer',
                                                    padding: '6px 8px',
                                                    borderRadius: '6px',
                                                    transition: 'background 0.2s',
                                                    backgroundColor: formData.semestreIds.includes(s.id) ? '#f0fdf4' : 'transparent',
                                                    border: formData.semestreIds.includes(s.id) ? '1px solid #bcf0da' : '1px solid transparent'
                                                }}>
                                                    <input
                                                        type="checkbox"
                                                        style={{ cursor: 'pointer', width: '16px', height: '16px', accentColor: 'var(--uasz-green)' }}
                                                        checked={formData.semestreIds.includes(s.id)}
                                                        onChange={() => handleSemestreToggle(s.id)}
                                                    />
                                                    <span style={{ fontWeight: formData.semestreIds.includes(s.id) ? '600' : 'normal' }}>
                                                        {s.libelle}
                                                    </span>
                                                </label>
                                            ))}
                                        {formData.formationId && semestres.filter(s => s.formation?.id === parseInt(formData.formationId)).length === 0 && (
                                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '10px', color: '#64748b', fontSize: '0.85rem' }}>
                                                Aucun semestre trouvé pour cette formation.
                                            </div>
                                        )}
                                        {!formData.formationId && (
                                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '10px', color: '#64748b', fontSize: '0.85rem' }}>
                                                Sélectionnez d'abord une formation.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => {
                                    setIsModalOpen(false);
                                    setFormData({ nom: '', formationId: '', semestreIds: [] });
                                }}>Annuler</button>
                                <button type="submit" className="btn btn-primary">{formData.id ? 'Mettre à jour' : 'Créer'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>
                {`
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
                .form-group { marginBottom: 1rem; }
                .form-control {
                    width: 100%; padding: 0.75rem; border: 1px solid var(--border-light); border-radius: 8px; font-size: 0.9rem;
                }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
            `}</style>
        </div>
    );
};

export default MaquettePage;
