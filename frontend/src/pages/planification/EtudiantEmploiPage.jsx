import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Layers, GraduationCap, ChevronLeft, ChevronRight } from 'lucide-react';
import PlanificationService from '../../services/PlanificationService';
import ParametresService from '../../services/ParametresService';
import AuthService from '../../services/AuthService';

const EtudiantEmploiPage = () => {
    const [seances, setSeances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [etudiant, setEtudiant] = useState(null);
    const [viewMode, setViewMode] = useState('HEBDOMADAIRE');
    const [currentWeekStart, setCurrentWeekStart] = useState(() => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(d.setDate(diff));
    });

    const user = AuthService.getCurrentUser();

    const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

    useEffect(() => {
        if (user?.id) {
            fetchEtudiantAndSeances();
        }
    }, [user?.id]);

    const fetchEtudiantAndSeances = async () => {
        try {
            setLoading(true);
            // 1. Récupérer les infos de l'étudiant (classe et groupe)
            const etudiantRes = await ParametresService.getEtudiantByUserId(user.id);
            const etu = etudiantRes.data;
            setEtudiant(etu);

            if (etu && etu.classe && etu.groupe) {
                // Détecter le mode de planning de la classe
                const vMode = etu.classe.typePlanning || 'HEBDOMADAIRE';
                setViewMode(vMode);

                // 2. Récupérer les séances pour cette classe et ce groupe
                const response = await PlanificationService.getSeancesForGroupe(etu.groupe.id, etu.classe.id, 1, vMode);
                setSeances(response.data);
            }
        } catch (err) {
            console.error("Erreur chargement emploi du temps étudiant:", err);
        } finally {
            setLoading(false);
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
                    Emploi du temps - {etudiant?.classe?.nom || '...'} - {etudiant?.groupe?.nom || '...'} (Sem 1-12)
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

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--uasz-green)', fontWeight: 'bold', background: 'white', padding: '8px 15px', borderRadius: '12px', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-sm)' }}>
                    <CalendarIcon size={18} /> {viewMode === 'FIXE' ? 'Planning de Référence' : 'Emploi Hebdomadaire'}
                </div>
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

                    {loading ? (
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.7)', zIndex: 100 }}>
                            <div className="loader"></div>
                        </div>
                    ) : !etudiant ? (
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '10px' }}>
                            <CalendarIcon size={48} color="var(--text-muted)" />
                            <p>Aucun profil étudiant lié à ce compte.</p>
                        </div>
                    ) : seances.map(s => {
                        const sDate = s.date ? new Date(s.date) : null;
                        if (viewMode === 'HEBDOMADAIRE' && sDate) {
                            const weekEnd = new Date(currentWeekStart);
                            weekEnd.setDate(weekEnd.getDate() + 6);
                            weekEnd.setHours(23, 59, 59);
                            if (sDate < currentWeekStart || sDate > weekEnd) return null;
                        }

                        const startH = parseInt(s.heureDebut.split(':')[0]);
                        const startM = parseInt(s.heureDebut.split(':')[1]);
                        const duration = s.dureeEffective || 120;

                        const leftOffset = (startH - 8) * 60 + startM;
                        const left = `calc(80px + ${leftOffset} * (100% - 80px) / (12 * 60))`;
                        const width = `calc(${duration} * (100% - 80px) / (12 * 60) - 4px)`;

                        const daySeanceIdx = s.jourSemaine ? s.jourSemaine - 1 : (sDate ? (sDate.getDay() + 6) % 7 : 0);
                        const top = daySeanceIdx * 140 + 5;

                        const colors = {
                            'CM': { border: '#22c55e', bg: '#f0fdf4' },
                            'TD': { border: '#eab308', bg: '#fefce8' },
                            'TP': { border: '#f97316', bg: '#fff7ed' }
                        };
                        const color = colors[s.typeSeance || 'CM'];

                        return (
                            <div key={s.id} className="hvr-grow" style={{
                                position: 'absolute',
                                top: `${top}px`,
                                left: left,
                                width: width,
                                height: '130px',
                                backgroundColor: 'white',
                                border: `2.2px solid ${color.border}`,
                                borderRadius: '4px',
                                padding: '8px 10px',
                                fontSize: '0.75rem',
                                zIndex: 10,
                                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                                display: 'flex',
                                flexDirection: 'column',
                                overflow: 'hidden',
                                transition: 'all 0.3s ease'
                            }}>
                                <div style={{ fontSize: '0.65rem', color: '#64748b', marginBottom: '6px' }}>
                                    {s.heureDebut}-{s.heureFin || ''}, Sem 1-12, {s.date || 'Planning Fixe'}
                                </div>
                                <div style={{ marginBottom: '3px' }}>
                                    <span style={{ fontWeight: '800' }}>Matière: </span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>{s.ec?.libelle || "Enseignement"}</span>
                                </div>
                                <div style={{ marginBottom: '3px' }}>
                                    <span style={{ fontWeight: '800' }}>Personnel: </span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>{s.enseignant ? `${s.enseignant.prenom} ${s.enseignant.nom}` : "À confirmer"}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: 'auto' }}>
                                    <span style={{ fontWeight: '800' }}>Salle: </span>
                                    <span style={{ fontWeight: '600', color: '#1e293b' }}>{s.salle ? s.salle.numero : "N/A"}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default EtudiantEmploiPage;
