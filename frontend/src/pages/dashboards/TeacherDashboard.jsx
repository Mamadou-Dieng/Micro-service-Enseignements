import React, { useState, useEffect } from 'react';
import { Calendar, Clock, BookOpen, Users, TrendingUp, Award, BarChart3, ArrowRight, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import SyllabusProgress from '../../components/common/SyllabusProgress';
import AuthService from '../../services/AuthService';
import EnseignantService from '../../services/EnseignantService';
import PlanificationService from '../../services/PlanificationService';

const TeacherDashboard = () => {
    const [teacherData, setTeacherData] = useState(null);
    const [prochainsCours, setProchainsCours] = useState([]);
    const [allSeances, setAllSeances] = useState([]);
    const [stats, setStats] = useState({ totalHours: 0, uniqueClasses: 0 });
    const [loading, setLoading] = useState(true);
    const [validatingSeance, setValidatingSeance] = useState(null);
    const [validationData, setValidationData] = useState({ contenuTraite: '', progression: 0 });
    const user = AuthService.getCurrentUser();

    useEffect(() => {
        fetchTeacherData();
    }, []);

    const fetchTeacherData = async () => {
        try {
            setLoading(true);
            const res = await EnseignantService.getEnseignantByUserId(user.id);
            if (res.data) {
                setTeacherData(res.data);

                // Fetch all seances for this teacher
                try {
                    const seancesRes = await PlanificationService.getSeancesByEnseignant(res.data.id);
                    const formatTime = (time) => {
                        if (!time) return '';
                        if (Array.isArray(time)) return `${String(time[0]).padStart(2, '0')}:${String(time[1]).padStart(2, '0')}`;
                        if (typeof time === 'string') return time.substring(0, 5);
                        return String(time);
                    };

                    const getMinutes = (time) => {
                        if (Array.isArray(time)) return time[0] * 60 + time[1];
                        if (typeof time === 'string') {
                            const parts = time.split(':').map(Number);
                            return parts[0] * 60 + (parts[1] || 0);
                        }
                        return 0;
                    };

                    const seances = (seancesRes.data || []).map(s => ({
                        ...s,
                        matiere: s.contenu || (s.typeSeance ? `Séance de ${s.typeSeance}` : 'Cours'),
                        horaire: `${formatTime(s.heureDebut)} - ${formatTime(s.heureFin)}`,
                        salle: s.salleId ? `Salle ${s.salleId}` : 'À confirmer',
                        groupeClasse: `Ens. #${s.enseignementId}`
                    }));
                    setAllSeances(seances);

                    const now = new Date();
                    const currentDay = now.getDay() === 0 ? 7 : now.getDay();
                    const currentTime = now.getHours() * 60 + now.getMinutes();

                    // Filter upcoming sessions
                    let upcomingSeances = seances.filter(s => s.date && new Date(s.date + 'T00:00:00') >= new Date(now.setHours(0, 0, 0, 0)));

                    if (upcomingSeances.length === 0) {
                        const fixedSessions = seances.filter(s => s.jourSemaine !== null && s.jourSemaine !== undefined);
                        upcomingSeances = fixedSessions.filter(s => {
                            if (Number(s.jourSemaine) > currentDay) return true;
                            if (Number(s.jourSemaine) === currentDay) {
                                return getMinutes(s.heureDebut) > currentTime;
                            }
                            return false;
                        });
                    }

                    upcomingSeances.sort((a, b) => {
                        if (a.date && b.date) return new Date(a.date) - new Date(b.date);
                        if (Number(a.jourSemaine) !== Number(b.jourSemaine)) return Number(a.jourSemaine || 0) - Number(b.jourSemaine || 0);
                        return getMinutes(a.heureDebut) - getMinutes(b.heureDebut);
                    });

                    setProchainsCours(upcomingSeances.slice(0, 3));

                    // Calculate stats
                    const totalHours = seances.reduce((sum, s) => sum + ((s.dureeEffective || 120) / 60), 0);
                    const uniqueClasses = new Set(seances.map(s => s.enseignement?.classeNom).filter(Boolean));

                    setStats({
                        totalHours: Math.round(totalHours),
                        uniqueClasses: uniqueClasses.size
                    });
                } catch (err) {
                    console.log('Erreur chargement séances:', err);
                }
            }
        } catch (err) {
            console.error('Erreur chargement données enseignant:', err);
            if (err.response?.status === 404) {
                setTeacherData("NOT_FOUND");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleOpenValidation = (cours) => {
        setValidatingSeance(cours);
        setValidationData({
            contenuTraite: cours.contenuTraite || '',
            progression: cours.enseignement?.progression || 0
        });
    };

    const handleConfirmValidation = async () => {
        try {
            const deroulement = {
                contenuTraite: validationData.contenuTraite,
                progression: parseInt(validationData.progression),
                seanceId: validatingSeance.id
            };
            await PlanificationService.validerSeance(validatingSeance.id, deroulement);
            setValidatingSeance(null);
            fetchTeacherData(); // Refresh data
        } catch (err) {
            console.error('Erreur lors de la validation:', err);
            alert('Erreur lors de la validation de la séance');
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

    if (teacherData === "NOT_FOUND") {
        return (
            <div style={{ maxWidth: '800px', margin: '40px auto', padding: '40px', textAlign: 'center' }}>
                <div className="glass-card fade-in" style={{ padding: '40px', borderTop: '6px solid var(--warning)' }}>
                    <div style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', color: 'var(--warning)' }}>
                        <AlertCircle size={48} />
                    </div>
                    <h2 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '16px', color: 'var(--text-main)' }}>Profil Pédagogique Introuvable</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.6', marginBottom: '24px' }}>
                        Bonjour <strong>{user?.username}</strong>,<br />
                        Votre compte utilisateur existe, mais il n'est actuellement relié à aucun profil dans la base des enseignants.
                        Sans ce lien, nous ne pouvons pas afficher vos statistiques ni vos notifications personnalisées.
                    </p>
                    <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '16px', textAlign: 'left', marginBottom: '24px' }}>
                        <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '10px' }}>Que faire ?</h4>
                        <ul style={{ color: '#64748b', fontSize: '0.95rem', paddingLeft: '20px' }}>
                            <li style={{ marginBottom: '8px' }}>Vérifiez auprès de l'administrateur que votre profil a été bien créé.</li>
                            <li>L'administrateur doit s'assurer que votre <strong>Utilisateur ID ({user?.id})</strong> est correctement renseigné dans votre fiche enseignant.</li>
                        </ul>
                    </div>
                    <button className="btn btn-primary" onClick={() => window.location.reload()} style={{ padding: '12px 32px' }}>
                        Actualiser la page
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {/* Hero Section */}
            <div className="welcome-banner slide-up" style={{ marginBottom: '40px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '10px', color: 'white' }}>
                        Bonjour, {teacherData?.prenom} {teacherData?.nom} <Sparkles size={24} style={{ display: 'inline', marginLeft: '10px' }} className="animate-float" />
                    </h1>
                    <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '600px', marginBottom: '20px' }}>
                        Prêt à inspirer vos étudiants aujourd'hui ? {teacherData?.grade && `${teacherData.grade}`}
                    </p>
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', backdropFilter: 'blur(5px)', fontSize: '0.9rem', fontWeight: '600' }}>
                            📅 {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', backdropFilter: 'blur(5px)', fontSize: '0.9rem', fontWeight: '600' }}>
                            👨‍🏫 {teacherData?.grade || 'Enseignant'}
                        </div>
                    </div>
                </div>
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }}></div>
                <div style={{ position: 'absolute', bottom: '-20px', right: '150px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}></div>
            </div>

            {/* Statistiques Personnelles */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '25px', marginBottom: '40px' }}>
                <div className="glass-card slide-up" style={{ padding: '24px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}>
                        <Clock size={32} />
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '5px' }}>
                        {stats.totalHours}h
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Volume Horaire</div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '5px' }}>Total prévu</div>
                </div>

                <div className="glass-card slide-up delay-100" style={{ padding: '24px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}>
                        <Users size={32} />
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '5px' }}>
                        {prochainsCours.length}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Cours à Venir</div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '5px' }}>Cette semaine</div>
                </div>

                <div className="glass-card slide-up delay-200" style={{ padding: '24px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}>
                        <BookOpen size={32} />
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '5px' }}>
                        {stats.uniqueClasses}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Classes</div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '5px' }}>Assignées</div>
                </div>

                <div className="glass-card slide-up delay-300" style={{ padding: '24px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '16px', backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}>
                        <Award size={32} />
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '5px' }}>
                        {teacherData?.statut || 'PER'}
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>Statut</div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '5px' }}>{teacherData?.grade}</div>
                </div>
            </div>

            {/* Prochains Cours */}
            <div className="glass-card slide-up delay-400" style={{ padding: '0', overflow: 'hidden', borderLeft: '6px solid var(--uasz-green)', marginBottom: '40px' }}>
                <div style={{ padding: '25px', background: 'linear-gradient(to right, #f8fafc, white)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Clock size={24} className="text-primary" /> Mes Prochains Cours
                        </h3>
                        <span style={{ padding: '5px 12px', borderRadius: '20px', background: '#dcfce7', color: '#15803d', fontSize: '0.8rem', fontWeight: '700' }}>
                            En direct
                        </span>
                    </div>

                    {prochainsCours.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {prochainsCours.map((cours, index) => (
                                <div key={index} style={{ padding: '20px', background: '#f8fafc', borderRadius: '12px', borderLeft: '4px solid var(--uasz-green)' }}>
                                    <h4 style={{ fontSize: '1.3rem', marginBottom: '15px', color: 'var(--uasz-green-dark)' }}>
                                        {cours.contenu || "Cours Magistral"}
                                    </h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '15px' }}>
                                        <div>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Horaire</span>
                                            <span style={{ fontWeight: '600', fontSize: '1rem' }}>{cours.heureDebut} - {cours.heureFin}</span>
                                        </div>
                                        <div>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Salle</span>
                                            <span style={{ fontWeight: '600', fontSize: '1rem' }}>Salle {cours.salleId || 'TBD'}</span>
                                        </div>
                                        <div>
                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Classe</span>
                                            <span style={{ fontWeight: '600', fontSize: '1rem' }}>{cours.groupeClasse || "À confirmer"}</span>
                                        </div>
                                    </div>

                                    <div style={{ background: 'white', padding: '15px', borderRadius: '10px', border: '1px dashed #e2e8f0' }}>
                                        <SyllabusProgress
                                            progress={cours.enseignement?.progression || 0}
                                            label="Progression du cours"
                                            color="var(--uasz-blue)"
                                        />
                                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                            <button
                                                className="btn btn-sm"
                                                onClick={() => handleOpenValidation(cours)}
                                                style={{ fontSize: '0.8rem', padding: '5px 12px', background: 'var(--uasz-green)', color: 'white', borderRadius: '6px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                                            >
                                                <CheckCircle2 size={14} /> Valider la séance
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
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

            {/* Actions Rapides */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                <button className="btn btn-primary slide-up delay-500" style={{ padding: '20px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span><Calendar size={20} style={{ marginRight: '10px' }} />Mon Emploi du Temps</span>
                    <ArrowRight size={20} />
                </button>
                <button className="btn slide-up delay-600" style={{ padding: '20px', fontSize: '1rem', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span><Users size={20} style={{ marginRight: '10px' }} />Mes Classes</span>
                    <ArrowRight size={20} />
                </button>
                <button className="btn slide-up delay-700" style={{ padding: '20px', fontSize: '1rem', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span><BookOpen size={20} style={{ marginRight: '10px' }} />Mes Vœux</span>
                    <ArrowRight size={20} />
                </button>
            </div>

            {/* Modal de Validation */}
            {validatingSeance && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
                    <div className="glass-card scale-in" style={{ width: '90%', maxWidth: '500px', padding: '30px', background: 'white' }}>
                        <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <CheckCircle2 className="text-primary" /> Valider la séance
                        </h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                            Mise à jour du syllabus pour : <strong>{validatingSeance.enseignement?.ecNom || validatingSeance.contenu}</strong>
                        </p>

                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>Contenu Traité</label>
                            <textarea
                                className="form-control"
                                value={validationData.contenuTraite}
                                onChange={(e) => setValidationData({ ...validationData, contenuTraite: e.target.value })}
                                placeholder="Décrivez brièvement ce qui a été couvert..."
                                style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}
                            />
                        </div>

                        <div style={{ marginBottom: '30px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                                Nouvelle Progression Global (%): {validationData.progression}%
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={validationData.progression}
                                onChange={(e) => setValidationData({ ...validationData, progression: e.target.value })}
                                style={{ width: '100%', cursor: 'pointer' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8', marginTop: '5px' }}>
                                <span>Début</span>
                                <span>Mi-parcours</span>
                                <span>Terminé</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                            <button className="btn" onClick={() => setValidatingSeance(null)} style={{ background: '#f1f5f9' }}>Annuler</button>
                            <button className="btn btn-primary" onClick={handleConfirmValidation}>Confirmer la validation</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;
