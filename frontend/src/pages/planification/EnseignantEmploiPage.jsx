import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, ChevronLeft, CheckCircle, ChevronRight, MapPin, Layers, User, BookOpen } from 'lucide-react';
import InfrastructureService from '../../services/InfrastructureService';
import PedagogiqueService from '../../services/PedagogiqueService';
import ParametresService from '../../services/ParametresService';
import PlanificationService from '../../services/PlanificationService';
import EnseignantService from '../../services/EnseignantService';
import AuthService from '../../services/AuthService';

const EnseignantEmploiPage = () => {
    const [seances, setSeances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [enseignants, setEnseignants] = useState([]);
    const [currentTeacher, setCurrentTeacher] = useState(null); // Store current teacher for non-admin
    const [selectedEnseignant, setSelectedEnseignant] = useState('');
    const [currentWeekStart, setCurrentWeekStart] = useState(() => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(d.setDate(diff));
    });

    const [currentDate, setCurrentDate] = useState(new Date());

    // Modal for Report
    const [selectedSeance, setSelectedSeance] = useState(null);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [reportData, setReportData] = useState({ estFaite: false, remarques: '', nombreAbsents: 0 });

    const user = AuthService.getCurrentUser();
    const isAdmin = user?.roles?.includes('ROLE_ADMIN');

    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    useEffect(() => {
        if (isAdmin) {
            fetchEnseignants();
        } else {
            // For non-admin users, fetch teacher entity to get enseignant.id
            const fetchCurrentTeacher = async () => {
                try {
                    const res = await EnseignantService.getEnseignantByUserId(user?.id);
                    if (res.data) {
                        setCurrentTeacher(res.data); // Store teacher data
                        setSelectedEnseignant(res.data.id); // Use enseignant.id, not user.id
                    }
                } catch (err) {
                    console.error('Erreur chargement enseignant:', err);
                }
            };
            fetchCurrentTeacher();
        }
    }, []);

    useEffect(() => {
        if (selectedEnseignant) {
            fetchTeacherSeances();
        }
    }, [selectedEnseignant, currentDate]);

    const fetchEnseignants = async () => {
        try {
            const response = await EnseignantService.getAllEnseignants();
            setEnseignants(response.data);
            if (response.data.length > 0) setSelectedEnseignant(response.data[0].id);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTeacherSeances = async () => {
        try {
            const [seancesRes, sallesRes, ensgRes, ecRes, enseignantsRes, classesRes, groupesRes] = await Promise.all([
                PlanificationService.getSeancesByEnseignant(selectedEnseignant),
                InfrastructureService.getAllSalles(),
                PedagogiqueService.getAllEnseignements(),
                ParametresService.getAllECs(),
                EnseignantService.getAllEnseignants(),
                ParametresService.getAllClasses(),
                ParametresService.getAllGroupes()
            ]);

            const allSeances = seancesRes.data || [];
            const allSalles = sallesRes.data || [];
            const allEnsg = ensgRes.data || [];
            const allEcs = ecRes.data || [];
            const allEnseignants = enseignantsRes.data || [];
            const allClasses = classesRes.data || [];
            const allGroupes = groupesRes.data || [];

            const enriched = allSeances.map(s => {
                const salle = allSalles.find(item => item.id === s.salleId);
                const enseignement = allEnsg.find(item => item.id === s.enseignementId);
                const ec = allEcs.find(item => item.id === enseignement?.ecId);
                const enseignant = allEnseignants.find(item => item.id === s.enseignantId);
                const classe = allClasses.find(item => item.id === s.classeId);
                const groupe = allGroupes.find(item => item.id === s.groupeId);

                // Build display name for class/group
                let classeNom = '';
                if (groupe) {
                    classeNom = `${classe?.libelle || 'Classe'} - Groupe ${groupe.numero || groupe.id}`;
                } else if (classe) {
                    classeNom = classe.libelle || 'Classe entière';
                }

                return {
                    ...s,
                    salle,
                    ec,
                    enseignement: {
                        ...enseignement,
                        classeNom
                    },
                    enseignant
                };
            });

            setSeances(enriched);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSeanceClick = (seance) => {
        const isPast = new Date(seance.date) < new Date();
        if (isPast) {
            setSelectedSeance(seance);
            setReportData({
                estFaite: seance.estFaite || false,
                remarques: seance.deroulement?.remarques || '',
                nombreAbsents: seance.deroulement?.nombreAbsents || 0
            });
            setIsReportModalOpen(true);
        }
    };

    const handleSubmitReport = async (e) => {
        e.preventDefault();
        try {
            await PlanificationService.validerSeance(selectedSeance.id, {
                remarques: reportData.remarques,
                nombreAbsents: reportData.nombreAbsents
            });
            setIsReportModalOpen(false);
            fetchTeacherSeances();
        } catch (err) {
            console.error("Erreur compte-rendu:", err);
        }
    };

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

    return (
        <div className="fade-in">
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1 style={{ color: '#b91c1c', fontSize: '2rem', fontWeight: '900', marginBottom: '0.2rem', textTransform: 'uppercase' }}>
                    Emploi du Temps 2024_2025_2nd
                </h1>
                <h2 style={{ color: '#15803d', fontSize: '1.2rem', fontWeight: 'bold' }}>
                    Enseignant: {isAdmin
                        ? (enseignants.find(e => e.id == selectedEnseignant)?.prenom + ' ' + enseignants.find(e => e.id == selectedEnseignant)?.nom)
                        : (currentTeacher ? `${currentTeacher.prenom} ${currentTeacher.nom}` : '...')}
                </h2>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ display: 'flex', gap: '5px', background: 'white', padding: '5px 10px', borderRadius: '12px', alignItems: 'center', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
                        <button className="btn" style={{ padding: '5px', border: 'none', background: 'none', color: 'var(--uasz-green)' }} onClick={handlePrevWeek}><ChevronLeft size={16} /></button>
                        <button className="btn" style={{ padding: '5px 10px', border: 'none', background: 'var(--uasz-green)', color: 'white', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 'bold' }} onClick={handleCurrentWeek}>Semaine en cours</button>
                        <button className="btn" style={{ padding: '5px', border: 'none', background: 'none', color: 'var(--uasz-green)' }} onClick={handleNextWeek}><ChevronRight size={16} /></button>
                    </div>
                </div>

                {isAdmin && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Voir pour :</span>
                        <select
                            className="modern-select"
                            style={{ padding: '8px 40px 8px 15px', width: '250px' }}
                            value={selectedEnseignant}
                            onChange={(e) => setSelectedEnseignant(e.target.value)}
                        >
                            {enseignants.map(e => <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>)}
                        </select>
                    </div>
                )}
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
                        if (!s.date) return null;
                        const sDate = new Date(s.date);
                        const weekEnd = new Date(currentWeekStart);
                        weekEnd.setDate(weekEnd.getDate() + 6);
                        weekEnd.setHours(23, 59, 59);

                        if (sDate < currentWeekStart || sDate > weekEnd) return null;

                        const startH = parseInt(s.heureDebut.split(':')[0]);
                        const startM = parseInt(s.heureDebut.split(':')[1]);
                        const duration = s.dureeEffective || 120;

                        const leftOffset = (startH - 8) * 60 + startM;
                        const left = `calc(80px + ${leftOffset} * (100% - 80px) / (12 * 60))`;
                        const width = `calc(${duration} * (100% - 80px) / (12 * 60) - 4px)`;

                        const daySeanceIdx = (sDate.getDay() + 6) % 7;
                        const top = daySeanceIdx * 140 + 5;

                        const isPast = sDate < new Date();

                        const colors = {
                            'CM': { border: '#22c55e', bg: '#f0fdf4' },
                            'TD': { border: '#eab308', bg: '#fefce8' },
                            'TP': { border: '#f97316', bg: '#fff7ed' }
                        };
                        const color = colors[s.typeSeance || 'CM'];

                        return (
                            <div key={s.id}
                                onClick={() => handleSeanceClick(s)}
                                className="hvr-grow"
                                style={{
                                    position: 'absolute',
                                    top: `${top}px`,
                                    left: left,
                                    width: width,
                                    height: '130px',
                                    backgroundColor: s.estFaite ? '#f8fafc' : 'white',
                                    border: `2.2px solid ${s.estFaite ? '#cbd5e1' : color.border}`,
                                    borderRadius: '4px',
                                    padding: '8px 10px',
                                    fontSize: '0.75rem',
                                    zIndex: 10,
                                    cursor: isPast ? 'pointer' : 'default',
                                    opacity: isPast && !s.estFaite ? 0.8 : 1,
                                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    overflow: 'hidden',
                                    transition: 'all 0.3s ease'
                                }}>
                                <div style={{ fontSize: '0.65rem', color: '#64748b', marginBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
                                    <span>{s.heureDebut}-{s.heureFin || ''}, Sem 1-12, {s.date}</span>
                                    {s.estFaite && <CheckCircle size={12} color="#10b981" />}
                                </div>
                                <div style={{ marginBottom: '3px' }}>
                                    <span style={{ fontWeight: '800' }}>Matière: </span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>
                                        {s.ec?.libelle || "Enseignement"} ({s.typeSeance || 'CM'})
                                    </span>
                                </div>
                                <div style={{ marginBottom: '3px' }}>
                                    <span style={{ fontWeight: '800' }}>Personnel: </span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>
                                        {s.enseignant ? `${s.enseignant.prenom} ${s.enseignant.nom}` : "À confirmer"}
                                    </span>
                                </div>
                                <div style={{ marginBottom: '3px' }}>
                                    <span style={{ fontWeight: '800' }}>Classe/Groupe: </span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>{s.enseignement?.classeNom || "Classe"}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: 'auto' }}>
                                    <span style={{ fontWeight: '800' }}>Salle: </span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>{s.salle ? s.salle.numero : "N/A"}</span>
                                    <span style={{ marginLeft: 'auto', fontWeight: '800', color: s.estFaite ? '#10b981' : '#f59e0b' }}>
                                        {s.estFaite ? "Réalisé" : (isPast ? "À justifier" : "Planifié")}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="card" style={{ marginTop: '2rem', border: '1px solid var(--border-light)' }}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Récapitulatif de votre charge de travail</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                        <div style={{ padding: '1.5rem', backgroundColor: '#ecfdf5', borderRadius: '12px', border: '1px solid #10b981' }}>
                            <div style={{ fontSize: '0.85rem', color: '#065f46', fontWeight: 'bold' }}>Heures CM effectuées</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#166534' }}>
                                {seances.filter(s => s.typeSeance === 'CM' && s.estFaite).length * 2}h
                            </div>
                        </div>
                        <div style={{ padding: '1.5rem', backgroundColor: '#fffbeb', borderRadius: '12px', border: '1px solid #f59e0b' }}>
                            <div style={{ fontSize: '0.85rem', color: '#92400e', fontWeight: 'bold' }}>Heures TD effectuées</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#b45309' }}>
                                {seances.filter(s => s.typeSeance === 'TD' && s.estFaite).length * 2}h
                            </div>
                        </div>
                        <div style={{ padding: '1.5rem', backgroundColor: '#eff6ff', borderRadius: '12px', border: '1px solid #3b82f6' }}>
                            <div style={{ fontSize: '0.85rem', color: '#1e40af', fontWeight: 'bold' }}>Heures TP effectuées</div>
                            <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#1d4ed8' }}>
                                {seances.filter(s => s.typeSeance === 'TP' && s.estFaite).length * 2}h
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Compte-rendu */}
            {isReportModalOpen && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
                    <div className="card fade-in" style={{ width: '500px', padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h2>Compte-rendu de séance</h2>
                            <button onClick={() => setIsReportModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>&times;</button>
                        </div>

                        {selectedSeance && (
                            <>
                                <p style={{ marginBottom: '1rem' }}>
                                    <strong>Cours :</strong> {selectedSeance.ec?.libelle}<br />
                                    <strong>Date :</strong> {new Date(selectedSeance.date).toLocaleDateString()}
                                </p>

                                <form onSubmit={handleSubmitReport} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 'bold', color: 'var(--uasz-green)' }}>
                                        <input
                                            type="checkbox"
                                            checked={reportData.estFaite}
                                            onChange={e => setReportData({ ...reportData, estFaite: e.target.checked })}
                                        />
                                        Le cours a été effectué
                                    </label>

                                    <div className="form-group">
                                        <label className="modern-label">Nombre d'étudiants absents</label>
                                        <input
                                            type="number"
                                            min="0"
                                            className="modern-input"
                                            value={reportData.nombreAbsents}
                                            onChange={e => setReportData({ ...reportData, nombreAbsents: parseInt(e.target.value) || 0 })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="modern-label">Remarques / Contenu traité</label>
                                        <textarea
                                            required={reportData.estFaite}
                                            className="modern-input"
                                            style={{ minHeight: '120px', resize: 'vertical' }}
                                            placeholder="Décrivez ce qui a été fait durant cette séance..."
                                            value={reportData.remarques}
                                            onChange={e => setReportData({ ...reportData, remarques: e.target.value })}
                                        />
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <button type="button" className="btn" onClick={() => setIsReportModalOpen(false)} style={{ flex: 1, backgroundColor: '#f1f5f9' }}>Annuler</button>
                                        <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Enregistrer le rapport</button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )
            }
        </div >
    );
};

export default EnseignantEmploiPage;
