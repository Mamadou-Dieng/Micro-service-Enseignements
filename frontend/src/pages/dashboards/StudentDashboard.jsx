import React, { useState, useEffect } from 'react';
import { Calendar, Clock, BookOpen, Users, Award, TrendingUp, MapPin, User, GraduationCap, Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import AuthService from '../../services/AuthService';
import ParametresService from '../../services/ParametresService';
import PedagogiqueService from '../../services/PedagogiqueService';
import PlanificationService from '../../services/PlanificationService';
import SyllabusProgress from '../../components/common/SyllabusProgress';

const StudentDashboard = () => {
    const [studentData, setStudentData] = useState(null);
    const [prochainCours, setProchainCours] = useState(null);
    const [emploiSemaine, setEmploiSemaine] = useState([]);
    const [loading, setLoading] = useState(true);
    const user = AuthService.getCurrentUser();

    useEffect(() => {
        fetchStudentData();
    }, []);

    const fetchStudentData = async () => {
        try {
            setLoading(true);
            const res = await ParametresService.getEtudiantByUserId(user.id);
            if (res.data) {
                setStudentData(res.data);

                // Fetch sessions for the student's class/group
                try {
                    const seancesRes = await PlanificationService.getSeancesForGroupe(
                        res.data.groupe?.id,
                        res.data.classe?.id
                    );
                    console.log('Séances brutes reçues:', seancesRes.data);

                    const allSeances = (seancesRes.data || []).map(s => {
                        // Format robustly the time
                        const formatTime = (time) => {
                            if (!time) return '';
                            if (Array.isArray(time)) return `${String(time[0]).padStart(2, '0')}:${String(time[1]).padStart(2, '0')}`;
                            if (typeof time === 'string') return time.substring(0, 5);
                            return String(time);
                        };

                        return {
                            ...s,
                            matiere: s.contenu || (s.typeSeance ? `Séance de ${s.typeSeance}` : 'Cours'),
                            enseignant: `Ens. #${s.enseignantId || '?'}`,
                            horaire: `${formatTime(s.heureDebut)} - ${formatTime(s.heureFin)}`,
                            salle: s.salleId ? `Salle ${s.salleId}` : 'À confirmer'
                        };
                    });

                    console.log('Séances mappées:', allSeances);

                    const now = new Date();
                    const currentDay = now.getDay() === 0 ? 7 : now.getDay(); // JS 0=Sun, Backend 1=Mon
                    const currentTime = now.getHours() * 60 + now.getMinutes();

                    // Logic for next class: 
                    // 1. Check dated sessions first (dated sessions are priority)
                    let upcoming = allSeances
                        .filter(s => s.date && new Date(s.date + 'T00:00:00') >= new Date(now.setHours(0, 0, 0, 0)))
                        .sort((a, b) => new Date(a.date) - new Date(b.date))[0];

                    // 2. If no upcoming dated sessions (or today is a match), check fixed sessions
                    if (!upcoming) {
                        const fixedSessions = allSeances.filter(s => s.jourSemaine !== null && s.jourSemaine !== undefined);

                        const getMinutes = (time) => {
                            if (Array.isArray(time)) return time[0] * 60 + time[1];
                            if (typeof time === 'string') {
                                const parts = time.split(':').map(Number);
                                return parts[0] * 60 + (parts[1] || 0);
                            }
                            return 0;
                        };

                        // Today's next fixed session
                        const todayNext = fixedSessions
                            .filter(s => Number(s.jourSemaine) === currentDay)
                            .filter(s => getMinutes(s.heureDebut) > currentTime)
                            .sort((a, b) => getMinutes(a.heureDebut) - getMinutes(b.heureDebut))[0];

                        if (todayNext) {
                            upcoming = todayNext;
                        } else {
                            // Tomorrow or further next fixed session
                            for (let i = 1; i <= 7; i++) {
                                const nextDay = (currentDay + i - 1) % 7 + 1;
                                const nextDaySession = fixedSessions
                                    .filter(s => Number(s.jourSemaine) === nextDay)
                                    .sort((a, b) => getMinutes(a.heureDebut) - getMinutes(b.heureDebut))[0];
                                if (nextDaySession) {
                                    upcoming = nextDaySession;
                                    break;
                                }
                            }
                        }
                    }

                    console.log('Prochain cours déterminé:', upcoming);
                    setProchainCours(upcoming);
                    setEmploiSemaine(allSeances.slice(0, 5));
                } catch (err) {
                    console.error('Erreur chargement séances:', err);
                }
            }
        } catch (err) {
            console.error('Erreur chargement données étudiant:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', flexDirection: 'column', gap: '20px' }}>
                <div className="loader"></div>
                <div style={{ animation: 'pulse 2s infinite', color: 'var(--text-muted)' }}>Chargement de votre espace...</div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {/* Hero Section */}
            <div className="welcome-banner slide-up" style={{ marginBottom: '40px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '10px', color: 'white' }}>
                        Bonjour, {studentData?.prenom} {studentData?.nom} <Sparkles size={24} style={{ display: 'inline', marginLeft: '10px' }} className="animate-float" />
                    </h1>
                    <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '600px', marginBottom: '20px' }}>
                        Bienvenue sur votre espace étudiant. {studentData?.classe?.nom && `Vous êtes inscrit(e) en ${studentData.classe.nom}.`}
                    </p>
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', backdropFilter: 'blur(5px)', fontSize: '0.9rem', fontWeight: '600' }}>
                            📅 {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', backdropFilter: 'blur(5px)', fontSize: '0.9rem', fontWeight: '600' }}>
                            🎓 {studentData?.matricule}
                        </div>
                    </div>
                </div>
                {/* Decorative Circles */}
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }}></div>
                <div style={{ position: 'absolute', bottom: '-20px', right: '150px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}></div>
            </div>

            {/* Informations Personnelles */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                <div className="glass-card slide-up" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <GraduationCap size={32} />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>Formation</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>{studentData?.classe?.formation?.nom || 'Non assigné'}</div>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {studentData?.classe?.formation?.filiere?.nom}
                    </div>
                </div>

                <div className="glass-card slide-up delay-100" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Users size={32} />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>Classe & Groupe</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>{studentData?.classe?.nom || 'Non assigné'}</div>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {studentData?.groupe?.nom || 'Aucun groupe'}
                    </div>
                </div>

                <div className="glass-card slide-up delay-200" style={{ padding: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                        <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Award size={32} />
                        </div>
                        <div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' }}>Matricule</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>{studentData?.matricule}</div>
                        </div>
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        Identifiant unique
                    </div>
                </div>
            </div>

            {/* Prochaine Séance */}
            <div className="glass-card slide-up delay-300" style={{ padding: '0', overflow: 'hidden', borderLeft: '6px solid var(--uasz-green)', marginBottom: '40px' }}>
                <div style={{ padding: '25px', background: 'linear-gradient(to right, #f8fafc, white)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Clock size={24} className="text-primary" /> Prochain Cours
                        </h3>
                        <span style={{ padding: '5px 12px', borderRadius: '20px', background: '#dcfce7', color: '#15803d', fontSize: '0.8rem', fontWeight: '700' }}>
                            Aujourd'hui
                        </span>
                    </div>

                    {prochainCours ? (
                        <div>
                            <h4 style={{ fontSize: '1.5rem', marginBottom: '15px', color: 'var(--uasz-green-dark)' }}>
                                {prochainCours.contenu || "Cours à venir"}
                            </h4>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Horaire</span>
                                    <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>{prochainCours.heureDebut} - {prochainCours.heureFin}</span>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Salle</span>
                                    <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>Salle {prochainCours.salleId || 'TBD'}</span>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Enseignant</span>
                                    <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>{prochainCours.enseignantNom || 'À confirmer'}</span>
                                </div>
                            </div>

                            <div style={{ marginTop: '25px', padding: '20px', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <SyllabusProgress
                                    progress={prochainCours.enseignement?.progression || 0}
                                    label="Progression du Syllabus"
                                    color="var(--uasz-green)"
                                />
                                {prochainCours.contenuTraite && (
                                    <div style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                        <strong>Dernier sujet traité :</strong> {prochainCours.contenuTraite}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                            <div style={{ marginBottom: '15px', opacity: 0.5 }}><Calendar size={48} /></div>
                            <p style={{ fontSize: '1.1rem' }}>Aucun cours programmé prochainement.</p>
                            <p style={{ fontSize: '0.9rem', opacity: 0.7 }}>Profitez de votre temps libre !</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Emploi du Temps de la Semaine */}
            <div className="glass-card slide-up delay-400" style={{ padding: '25px' }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Calendar size={24} className="text-primary" /> Emploi du Temps de la Semaine
                </h3>

                {emploiSemaine.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {emploiSemaine.map((seance, index) => (
                            <div key={index} style={{ padding: '15px', background: '#f8fafc', borderRadius: '12px', borderLeft: '4px solid var(--uasz-green)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontWeight: '700', fontSize: '1.1rem', marginBottom: '5px' }}>{seance.matiere}</div>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{seance.enseignant}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontWeight: '600', color: 'var(--uasz-green)' }}>{seance.horaire}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{seance.salle}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        <div style={{ marginBottom: '15px', opacity: 0.5 }}><BookOpen size={48} /></div>
                        <p style={{ fontSize: '1.1rem' }}>Aucune séance planifiée cette semaine.</p>
                        <p style={{ fontSize: '0.9rem', opacity: 0.7 }}>Consultez votre emploi du temps complet dans la section Planification.</p>
                    </div>
                )}
            </div>

            {/* Actions Rapides */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '40px' }}>
                <button className="btn btn-primary slide-up delay-500" style={{ padding: '20px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span><Calendar size={20} style={{ marginRight: '10px' }} />Mon Emploi du Temps</span>
                    <ArrowRight size={20} />
                </button>
                <button className="btn slide-up delay-600" style={{ padding: '20px', fontSize: '1rem', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span><BookOpen size={20} style={{ marginRight: '10px' }} />Ma Maquette</span>
                    <ArrowRight size={20} />
                </button>
            </div>
        </div>
    );
};

export default StudentDashboard;
