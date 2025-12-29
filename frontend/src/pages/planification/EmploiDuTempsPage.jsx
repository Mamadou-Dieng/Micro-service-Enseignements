import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, Plus, MapPin, User, BookOpen, Layers, Repeat, Filter } from 'lucide-react';
import PlanificationService from '../../services/PlanificationService';
import ParametresService from '../../services/ParametresService';
import InfrastructureService from '../../services/InfrastructureService';
import EnseignantService from '../../services/EnseignantService';
import Modal from '../../components/common/Modal';

const EmploiDuTempsPage = () => {
    const [seances, setSeances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('HEBDOMADAIRE'); // 'FIXE' ou 'HEBDOMADAIRE'

    // Filtres
    const [classes, setClasses] = useState([]);
    const [semestres, setSemestres] = useState([]);
    const [selectedClasse, setSelectedClasse] = useState('');
    const [selectedGroupe, setSelectedGroupe] = useState('');
    const [selectedSemestre, setSelectedSemestre] = useState('');
    const [filteredSemestres, setFilteredSemestres] = useState([]);

    const [currentGroups, setCurrentGroups] = useState([]);
    const [allSalles, setAllSalles] = useState([]);
    const [allEnseignants, setAllEnseignants] = useState([]);
    const [allEnseignements, setAllEnseignements] = useState([]);
    const [allEcs, setAllEcs] = useState([]);
    const [currentEmploi, setCurrentEmploi] = useState(null);
    const [isEditingDates, setIsEditingDates] = useState(false);
    const [tempDates, setTempDates] = useState({ dateDebut: '', dateFin: '' });
    const [currentWeekStart, setCurrentWeekStart] = useState(() => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Ajuster au Lundi
        return new Date(d.setDate(diff));
    });

    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    useEffect(() => {
        fetchMetadata();
    }, []);

    useEffect(() => {
        if (selectedClasse) {
            const cls = classes.find(c => c.id == selectedClasse);
            if (cls) {
                if (cls.typePlanning) setViewMode(cls.typePlanning);

                if (cls.typePlanning) setViewMode(cls.typePlanning);

                // Fetch semesters dynamically
                const fetchSemesters = async () => {
                    try {
                        const res = await ParametresService.getSemestresByClasse(selectedClasse);
                        const classSemestres = Array.isArray(res.data) ? res.data : [];
                        setFilteredSemestres(classSemestres);

                        if (classSemestres.length > 0) {
                            const isStillValid = classSemestres.some(s => String(s.id) === String(selectedSemestre));
                            if (!isStillValid) {
                                setSelectedSemestre(classSemestres[0].id);
                            }
                        } else {
                            // If no specific semesters, fallback to all semesters or clear
                            setFilteredSemestres([]);
                        }
                    } catch (err) {
                        console.error("Erreur chargement semestres:", err);
                        setFilteredSemestres([]);
                    }
                };
                fetchSemesters();

                // Récupération sécurisée des groupes via l'API
                const fetchGroups = async () => {
                    try {
                        const res = await ParametresService.getGroupesByClasse(selectedClasse);
                        const classGroupes = Array.isArray(res.data) ? res.data : [];
                        setCurrentGroups([{ id: 'ALL', nom: 'Tous les groupes' }, ...classGroupes]);
                    } catch (err) {
                        console.error("Erreur chargement groupes:", err);
                        // Fallback sur les groupes imbriqués si l'API échoue
                        const classGroupes = Array.isArray(cls.groupes) ? cls.groupes : [];
                        setCurrentGroups([{ id: 'ALL', nom: 'Tous les groupes' }, ...classGroupes]);
                    }
                };
                fetchGroups();

                // Forcer la sélection de 'ALL' par défaut
                setSelectedGroupe('ALL');
            }
        }
    }, [selectedClasse, classes]);

    useEffect(() => {
        if (selectedGroupe) {
            fetchSeances();
        } else {
            setLoading(false);
            setSeances([]);
        }
    }, [selectedGroupe, selectedClasse, viewMode, selectedSemestre, currentWeekStart]);

    const fetchMetadata = async () => {
        setLoading(true);
        try {
            const [classRes, semRes, sallesRes, ensRes, enseignementsRes, ecsRes] = await Promise.all([
                ParametresService.getAllClasses(),
                ParametresService.getAllSemestres(),
                InfrastructureService.getAllSalles(),
                EnseignantService.getAllEnseignants(),
                PlanificationService.getAllEnseignements(),
                ParametresService.getAllECs()
            ]);
            setClasses(classRes?.data || []);
            setSemestres(semRes?.data || []);
            setAllSalles(sallesRes?.data || []);
            setAllEnseignants(ensRes?.data || []);
            setAllEnseignements(enseignementsRes?.data || []);
            setAllEcs(ecsRes?.data || []);

            if (classRes?.data?.length > 0) setSelectedClasse(classRes.data[0].id);
            if (semRes?.data?.length > 0) setSelectedSemestre(semRes.data[0].id);

            if (!classRes?.data?.length) setLoading(false);
        } catch (err) {
            console.error("Erreur métadonnées", err);
            setLoading(false);
        }
    };

    const fetchSeances = async () => {
        try {
            setLoading(true);
            // On récupère les séances pour le groupe (Inclut les CM de la classe auto via le service avec filtrage par type fixe/hebdo)
            const groupId = selectedGroupe === 'ALL' ? null : selectedGroupe;
            const response = await PlanificationService.getSeancesForGroupe(groupId, selectedClasse, selectedSemestre, viewMode);

            let filtered = response.data;
            // Filtrage par type de planning et plage de dates si HEBDOMADAIRE
            if (viewMode === 'FIXE') {
                filtered = filtered.filter(s => s.jourSemaine !== null);
            } else {
                // HEBDOMADAIRE : Seules les séances de la semaine sélectionnée
                const weekEnd = new Date(currentWeekStart);
                weekEnd.setDate(weekEnd.getDate() + 6);
                weekEnd.setHours(23, 59, 59);

                filtered = filtered.filter(s => {
                    if (!s.date) return false;
                    const sDate = new Date(s.date);
                    return sDate >= currentWeekStart && sDate <= weekEnd;
                });
            }
            // Note: Le filtrage par semestre pourrait se faire ici ou via l'emploiId si stocké

            setSeances(filtered || []);

            // On récupère aussi les détails de l'emploi pour afficher les dates de validité
            const emploisRes = await PlanificationService.getAllEmplois();
            const emp = emploisRes.data.find(e =>
                (groupId ? e.groupeId == groupId : true) &&
                e.semestreId == selectedSemestre &&
                e.typePlanning == viewMode &&
                (groupId ? true : e.classeId == selectedClasse) // Note: Backend handles this distinction
            );
            if (emp) {
                setCurrentEmploi(emp);
                setTempDates({ dateDebut: emp.dateDebut || '', dateFin: emp.dateFin || '' });
            } else {
                setCurrentEmploi(null);
            }
        } catch (err) {
            console.error("Erreur séances", err);
            setSeances([]);
        } finally {
            setLoading(false);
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
        typeSeance: 'CM',
        semestreId: ''
    });

    const handlePrevWeek = () => {
        const d = new Date(currentWeekStart);
        d.setDate(d.getDate() - 7);
        setCurrentWeekStart(d);
    };

    const handleNextWeek = () => {
        const d = new Date(currentWeekStart);
        d.setDate(d.getDate() + 7);
        setCurrentWeekStart(d);
    };

    const handleCurrentWeek = () => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        setCurrentWeekStart(new Date(d.setDate(diff)));
    };

    const getWeekDays = () => {
        const weekDays = [];
        for (let i = 0; i < 6; i++) {
            const d = new Date(currentWeekStart);
            d.setDate(d.getDate() + i);
            weekDays.push(d);
        }
        return weekDays;
    };

    // Update defaults when selections change
    useEffect(() => {
        setFormData(prev => ({
            ...prev,
            groupeId: selectedGroupe,
            classeId: selectedClasse,
            semestreId: selectedSemestre
        }));
    }, [selectedGroupe, selectedClasse, selectedSemestre]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name === 'enseignementId' && value) {
            const ens = allEnseignements.find(item => item.id == value);
            if (ens) {
                setFormData(prev => ({
                    ...prev,
                    [name]: value,
                    // Si l'enseignement est lié à une classe ou un groupe, on pré-remplit
                    classeId: ens.classeId || prev.classeId || '',
                    groupeId: ens.groupeId || (ens.classeId ? 'CLASS' : prev.groupeId) || ''
                }));
                return;
            }
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const dayMap = { 'LUNDI': 1, 'MARDI': 2, 'MERCREDI': 3, 'JEUDI': 4, 'VENDREDI': 5, 'SAMEDI': 6, 'DIMANCHE': 7 };
            const payload = {
                ...formData,
                jourSemaine: viewMode === 'FIXE' ? dayMap[formData.jourSemaine] : null,
                date: viewMode === 'HEBDOMADAIRE' ? formData.date : null,
                salleId: formData.salleId ? parseInt(formData.salleId) : null,
                enseignantId: formData.enseignantId ? parseInt(formData.enseignantId) : null,
                groupeId: (formData.groupeId && formData.groupeId !== 'CLASS') ? parseInt(formData.groupeId) : null,
                classeId: formData.classeId ? parseInt(formData.classeId) : null,
                enseignementId: formData.enseignementId ? parseInt(formData.enseignementId) : null,
                semestreId: formData.semestreId ? parseInt(formData.semestreId) : null
            };

            await PlanificationService.createSeance(payload);
            setShowModal(false);
            setFormData({
                jourSemaine: 'LUNDI', date: '', heureDebut: '', heureFin: '',
                salleId: '', enseignantId: '', groupeId: '', classeId: '',
                enseignementId: '', typeSeance: 'CM'
            });
            // Initialiser les filtres avec les valeurs courantes pour faciliter la saisie suivante
            setFormData(prev => ({ ...prev, groupeId: selectedGroupe, classeId: selectedClasse }));

            fetchSeances();
            alert("✅ Séance planifiée avec succès !");
        } catch (err) {
            console.error(err);
            alert("Erreur lors de la création de la séance.");
        }
    };

    const handleUpdateDates = async () => {
        try {
            if (!currentEmploi) return;
            await PlanificationService.updateEmploi(currentEmploi.id, {
                ...currentEmploi,
                dateDebut: tempDates.dateDebut,
                dateFin: tempDates.dateFin
            });
            setCurrentEmploi({ ...currentEmploi, ...tempDates });
            setIsEditingDates(false);
            alert("✅ Période de validité mise à jour !");
        } catch (err) {
            console.error(err);
            alert("❌ Erreur lors de la mise à jour des dates.");
        }
    };

    return (
        <div className="fade-in">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1 style={{ color: '#b91c1c', fontSize: '2rem', fontWeight: '900', marginBottom: '0.2rem', textTransform: 'uppercase' }}>
                    Emploi du Temps 2024_2025_2nd
                </h1>
                <h2 style={{ color: '#15803d', fontSize: '1.2rem', fontWeight: 'bold' }}>
                    Emploi du temps Groupe - {selectedClasse ? classes.find(c => c.id == selectedClasse)?.nom : '...'} -
                    {selectedGroupe !== 'ALL' ? currentGroups.find(g => g.id == selectedGroupe)?.nom : 'Tous les groupes'}
                    (Sem 1-12)
                </h2>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {viewMode === 'HEBDOMADAIRE' && (
                        <div style={{ display: 'flex', gap: '5px', background: 'white', padding: '5px 10px', borderRadius: '12px', alignItems: 'center', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
                            <button className="btn" style={{ padding: '5px', border: 'none', background: 'none', color: 'var(--uasz-green)' }} onClick={handlePrevWeek}><ChevronLeft size={16} /></button>
                            <button className="btn" style={{ padding: '5px 10px', border: 'none', background: 'var(--uasz-green)', color: 'white', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 'bold' }} onClick={handleCurrentWeek}>Semaine en cours</button>
                            <button className="btn" style={{ padding: '5px', border: 'none', background: 'none', color: 'var(--uasz-green)' }} onClick={handleNextWeek}><ChevronRight size={16} /></button>
                        </div>
                    )}
                </div>

            </div>

            <div className="card glass-card hvr-premium" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-end', border: 'none' }}>
                <div style={{ flex: '1 1 200px' }}>
                    <label className="modern-label">Semestre</label>
                    <select className="modern-select" value={selectedSemestre} onChange={e => setSelectedSemestre(e.target.value)}>
                        {(filteredSemestres.length > 0 ? filteredSemestres : semestres).map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
                    </select>
                </div>
                <div style={{ flex: '1 1 200px' }}>
                    <label className="modern-label">Classe</label>
                    <select className="modern-select" value={selectedClasse} onChange={e => setSelectedClasse(e.target.value)}>
                        {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                    </select>
                </div>
                <div style={{ flex: '1 1 200px' }}>
                    <label className="modern-label">Groupe</label>
                    <select className="modern-select" value={selectedGroupe} onChange={e => setSelectedGroupe(e.target.value)}>
                        {currentGroups.map(g => <option key={g.id} value={g.id}>{g.nom}</option>)}
                    </select>
                </div>

                {currentEmploi && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', padding: '10px 15px', background: 'var(--bg-main)', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            <CalendarIcon size={14} />
                            {isEditingDates ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <input type="date" value={tempDates.dateDebut} onChange={e => setTempDates({ ...tempDates, dateDebut: e.target.value })} style={{ padding: '2px 5px', borderRadius: '4px', border: '1px solid var(--border-light)' }} />
                                    <span>au</span>
                                    <input type="date" value={tempDates.dateFin} onChange={e => setTempDates({ ...tempDates, dateFin: e.target.value })} style={{ padding: '2px 5px', borderRadius: '4px', border: '1px solid var(--border-light)' }} />
                                    <button onClick={handleUpdateDates} style={{ padding: '2px 8px', background: 'var(--uasz-green)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>OK</button>
                                    <button onClick={() => setIsEditingDates(false)} style={{ padding: '2px 8px', background: 'var(--text-muted)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Annuler</button>
                                </div>
                            ) : (
                                <>
                                    <span>Période : {currentEmploi.dateDebut ? new Date(currentEmploi.dateDebut).toLocaleDateString() : 'Non définie'} au {currentEmploi.dateFin ? new Date(currentEmploi.dateFin).toLocaleDateString() : 'Non définie'}</span>
                                    <button onClick={() => setIsEditingDates(true)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '0', fontSize: '0.8rem', textDecoration: 'underline' }}>Modifier</button>
                                </>
                            )}
                        </div>
                    </div>
                )}

                <button className="btn btn-primary" style={{ padding: '10px 20px', height: '48px' }} onClick={() => setShowModal(true)}>
                    <Plus size={20} /> Nouvelle Séance
                </button>

            </div>

            <div className="card" style={{ padding: '0', overflow: 'auto', border: '1px solid #94a3b8', borderRadius: '0' }}>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: `80px repeat(12, 1fr)`,
                    backgroundColor: 'white',
                    borderBottom: '1px solid #94a3b8'
                }}>
                    <div style={{ padding: '10px', borderRight: '1px solid #94a3b8' }}></div>
                    {hours.slice(0, 12).map((hour, idx) => (
                        <div key={idx} style={{
                            padding: '10px 5px',
                            textAlign: 'center',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                            color: '#1e293b',
                            borderRight: '1px solid #94a3b8',
                            minWidth: '100px',
                            backgroundColor: '#f8fafc',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {hour} - {hours[idx + 1]}
                        </div>
                    ))}
                </div>

                <div style={{ position: 'relative', width: '100%', minHeight: '800px' }}>
                    {/* Lignes pour les jours */}
                    {days.map((day, idx) => (
                        <div key={day} style={{
                            display: 'grid',
                            gridTemplateColumns: '80px repeat(12, 1fr)',
                            height: '140px',
                            borderBottom: '1px solid #94a3b8'
                        }}>
                            <div style={{
                                padding: '10px',
                                writingMode: 'vertical-lr',
                                transform: 'rotate(180deg)',
                                textAlign: 'center',
                                fontWeight: '900',
                                backgroundColor: '#f8fafc',
                                borderRight: '1px solid #94a3b8',
                                color: '#1e3a8a',
                                fontSize: '1rem',
                                textTransform: 'lowercase'
                            }}>
                                {day}
                            </div>
                            {hours.slice(0, 12).map((_, hIdx) => (
                                <div key={hIdx} style={{
                                    borderRight: '1px solid #94a3b8',
                                    position: 'relative',
                                    backgroundColor: hIdx % 2 === 0 ? 'transparent' : 'rgba(248, 250, 252, 0.5)'
                                }}>
                                    {/* Ligne pointillée pour la demi-heure */}
                                    <div style={{
                                        position: 'absolute',
                                        left: '50%',
                                        top: 0,
                                        bottom: 0,
                                        borderRight: '1px dashed #e2e8f0',
                                        zIndex: 0
                                    }}></div>
                                </div>
                            ))}
                        </div>
                    ))}

                    {seances.map(s => {
                        const startH = parseInt(s.heureDebut.split(':')[0]);
                        const startM = parseInt(s.heureDebut.split(':')[1]);
                        const duration = s.dureeEffective || 120;

                        // Calcul du left (horizonal)
                        const leftOffset = (startH - 8) * 60 + startM;
                        // On a 12 slots de 1h de 8h à 20h
                        const left = `calc(80px + ${leftOffset} * (100% - 80px) / (12 * 60))`;
                        const width = `calc(${duration} * (100% - 80px) / (12 * 60) - 4px)`;

                        // Calcul du top (vertical)
                        const daySeanceIdx = s.jourSemaine ? s.jourSemaine - 1 : (s.date ? (new Date(s.date).getDay() + 6) % 7 : 0);

                        const top = daySeanceIdx * 140 + 5;

                        // Configuration ULTRA Premium (Neon / Glass / Deep Gradients)
                        const styleConfig = {
                            'CM': {
                                gradient: 'linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)', // Emerald Deep
                                shadow: '0 8px 32px rgba(16, 185, 129, 0.4)',
                                border: '1px solid rgba(16, 185, 129, 0.5)',
                                glow: '0 0 15px rgba(16, 185, 129, 0.6)'
                            },
                            'TD': {
                                gradient: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 50%, #60a5fa 100%)', // Blue Electric
                                shadow: '0 8px 32px rgba(37, 99, 235, 0.4)',
                                border: '1px solid rgba(37, 99, 235, 0.5)',
                                glow: '0 0 15px rgba(37, 99, 235, 0.6)'
                            },
                            'TP': {
                                gradient: 'linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)', // Amber Bright
                                shadow: '0 8px 32px rgba(217, 119, 6, 0.4)',
                                border: '1px solid rgba(217, 119, 6, 0.5)',
                                glow: '0 0 15px rgba(217, 119, 6, 0.6)'
                            }
                        };
                        const theme = styleConfig[s.typeSeance] || styleConfig['CM'];

                        // Résolution des objets liés (Backend Microservice renvoie souvent des ID)
                        const enseignant = s.enseignant || allEnseignants.find(e => e.id === s.enseignantId);
                        const salle = s.salle || allSalles.find(sa => sa.id === s.salleId);

                        // Pour l'EC, on peut avoir un lien direct ou via 'enseignement'
                        // Stratégie: 1. s.ec (objet) 2. s.enseignementId -> allEcs (si ID match) 3. s.enseignementId -> allEnseignements -> ecId -> allEcs
                        let ec = s.ec;
                        if (!ec && s.enseignementId) {
                            // Essai 1: enseignementId correspond direct à un EC (cas fréquent migration)
                            ec = allEcs.find(e => e.id === s.enseignementId);

                            // Essai 2: enseignementId correspond à un Enseignement qui contient l'EC
                            if (!ec) {
                                const ens = allEnseignements.find(e => e.id === s.enseignementId);
                                if (ens && ens.ecId) {
                                    ec = allEcs.find(e => e.id === ens.ecId);
                                } else if (ens && ens.ec) {
                                    ec = ens.ec; // Si objet imbriqué
                                }
                            }
                        }

                        return (
                            <div key={s.id} className="hvr-grow" style={{
                                position: 'absolute',
                                top: `${top}px`,
                                left: left,
                                width: width,
                                height: '130px',
                                background: theme.gradient,
                                borderRadius: '16px', // Plus arrondi
                                padding: '0', // Reset padding pour layout interne
                                fontSize: '0.75rem',
                                zIndex: 10,
                                boxShadow: theme.shadow,
                                border: theme.border,
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                                transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', // Bouncy transition
                                cursor: 'pointer',
                                color: 'white'
                            }}
                                onClick={() => handleEditSeance(s)}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'translateY(-6px) scale(1.03)';
                                    e.currentTarget.style.boxShadow = theme.glow;
                                    e.currentTarget.style.zIndex = 50;
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                    e.currentTarget.style.boxShadow = theme.shadow;
                                    e.currentTarget.style.zIndex = 10;
                                }}
                            >
                                {/* Header: Heure & Type */}
                                <div style={{
                                    padding: '8px 12px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    borderBottom: '1px solid rgba(255,255,255,0.1)',
                                    background: 'rgba(0,0,0,0.1)'
                                }}>
                                    <div style={{
                                        display: 'flex', alignItems: 'center', gap: '6px',
                                        background: 'rgba(255,255,255,0.25)', padding: '2px 8px', borderRadius: '12px',
                                        backdropFilter: 'blur(4px)', fontWeight: '800', fontSize: '0.7rem',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                    }}>
                                        {s.typeSeance}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', opacity: 0.95, textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                                        <Clock size={12} strokeWidth={3} />
                                        <span style={{ fontWeight: '700', fontSize: '0.8rem', letterSpacing: '0.5px' }}>
                                            {s.heureDebut ? s.heureDebut.substring(0, 5) : ''}
                                        </span>
                                    </div>
                                </div>

                                {/* Body: Matière */}
                                <div style={{
                                    flex: 1, padding: '10px 12px',
                                    display: 'flex', flexDirection: 'column', justifyContent: 'center',
                                    background: 'linear-gradient(to bottom, rgba(255,255,255,0.1), rgba(255,255,255,0))'
                                }}>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                                        <BookOpen size={16} strokeWidth={2.5} style={{ marginTop: '2px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }} />
                                        <span style={{
                                            fontWeight: '900', fontSize: '0.9rem', lineHeight: '1.2',
                                            textTransform: 'uppercase', letterSpacing: '0.3px',
                                            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                                            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                                        }}>
                                            {ec ? ec.libelle : (s.contenu || "Enseignement")}
                                        </span>
                                    </div>
                                </div>

                                {/* Footer: Meta Info */}
                                <div style={{
                                    padding: '8px 12px',
                                    background: 'rgba(0,0,0,0.25)',
                                    backdropFilter: 'blur(8px)',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <User size={12} style={{ opacity: 0.9 }} />
                                        <span style={{ fontWeight: '600', fontSize: '0.75rem', opacity: 0.95 }}>
                                            {enseignant ? `${enseignant.prenom.charAt(0)}. ${enseignant.nom}` : "À confirmer"}
                                        </span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <MapPin size={12} style={{ opacity: 0.9 }} />
                                        <span style={{ fontWeight: '700', fontSize: '0.75rem' }}>
                                            {salle ? salle.numero : "?"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => setShowModal(false)}
                title="Planifier une Séance"
                footer={(
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', width: '100%' }}>
                        <button type="button" className="btn" style={{ backgroundColor: '#f1f5f9', color: '#475569' }} onClick={() => setShowModal(false)}>Annuler</button>
                        <button type="submit" form="planifier-form" className="btn btn-primary">Planifier</button>
                    </div>
                )}
            >
                <form id="planifier-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="modern-label">Matière (Enseignement)</label>
                        <select name="enseignementId" className="modern-select" value={formData.enseignementId} onChange={handleInputChange} required>
                            <option value="">Choisir la matière...</option>
                            {allEnseignements.map(e => {
                                const ec = allEcs.find(item => item.id == e.ecId);
                                return (
                                    <option key={e.id} value={e.id}>
                                        {ec ? ec.libelle : `Matière #${e.ecId}`}
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="modern-label">Type de Séance</label>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            {['CM', 'TD', 'TP'].map(type => (
                                <label key={type} style={{
                                    flex: 1,
                                    padding: '10px',
                                    borderRadius: '10px',
                                    border: `2px solid ${formData.typeSeance === type ? 'var(--uasz-green)' : 'var(--border-light)'}`,
                                    backgroundColor: formData.typeSeance === type ? 'rgba(46, 204, 113, 0.1)' : 'white',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '8px',
                                    transition: 'all 0.3s ease'
                                }}>
                                    <input
                                        type="radio"
                                        name="typeSeance"
                                        value={type}
                                        checked={formData.typeSeance === type}
                                        onChange={handleInputChange}
                                        style={{ display: 'none' }}
                                    />
                                    <span style={{ fontWeight: 700, color: formData.typeSeance === type ? 'var(--uasz-green)' : 'var(--text-muted)' }}>{type}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {viewMode === 'FIXE' ? (
                        <div className="form-group">
                            <label className="modern-label">Jour de la semaine</label>
                            <select name="jourSemaine" className="modern-select" value={formData.jourSemaine} onChange={handleInputChange}>
                                <option value="LUNDI">Lundi</option>
                                <option value="MARDI">Mardi</option>
                                <option value="MERCREDI">Mercredi</option>
                                <option value="JEUDI">Jeudi</option>
                                <option value="VENDREDI">Vendredi</option>
                                <option value="SAMEDI">Samedi</option>
                            </select>
                        </div>
                    ) : (
                        <div className="form-group">
                            <label className="modern-label">Date de la séance</label>
                            <input type="date" name="date" className="modern-input" value={formData.date} onChange={handleInputChange} required />
                        </div>
                    )}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <label className="modern-label">Heure Début</label>
                            <input type="time" name="heureDebut" className="modern-input" value={formData.heureDebut} onChange={handleInputChange} required />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label className="modern-label">Heure Fin</label>
                            <input type="time" name="heureFin" className="modern-input" value={formData.heureFin} onChange={handleInputChange} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Salle</label>
                        <select name="salleId" className="modern-select" value={formData.salleId} onChange={handleInputChange} required>
                            <option value="">Choisir...</option>
                            {allSalles.map(s => (
                                <option key={s.id} value={s.id}>
                                    {s.batiment ? `${s.batiment.nom} ` : ''}{s.numero} ({s.capacite} pl.)
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Enseignant</label>
                        <select name="enseignantId" className="modern-select" value={formData.enseignantId} onChange={handleInputChange} required>
                            <option value="">Choisir...</option>
                            {allEnseignants.map(e => (
                                <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <div style={{ flex: 1 }}>
                            <label className="modern-label">Groupe</label>
                            <select name="groupeId" className="modern-select" value={formData.groupeId} onChange={handleInputChange} required>
                                <option value="">Choisir...</option>
                                <option value="CLASS" style={{ fontWeight: 'bold', color: 'var(--uasz-green)' }}>★ Toute la classe (CM)</option>
                                {currentGroups.filter(g => g.id !== 'ALL').map(g => (
                                    <option key={g.id} value={g.id}>{g.nom}</option>
                                ))}
                            </select>
                        </div>
                        <div style={{ flex: 1 }}>
                            <label className="modern-label">Classe (Optionnel)</label>
                            <select name="classeId" className="modern-select" value={formData.classeId} onChange={handleInputChange}>
                                <option value="">Choisir...</option>
                                {classes.map(c => (
                                    <option key={c.id} value={c.id}>{c.nom}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </form>
            </Modal>
        </div >
    );
};

export default EmploiDuTempsPage;
