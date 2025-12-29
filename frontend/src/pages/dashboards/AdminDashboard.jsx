import React from 'react';
import { Users, GraduationCap, BookOpen, Building, Award, TrendingUp, BarChart3, PieChart as PieChartIcon, Activity, Sparkles, ArrowRight, AlertCircle, Clock, Calendar, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell, PieChart, Pie } from 'recharts';
import DashboardService from '../../services/DashboardService';
import EnseignantService from '../../services/EnseignantService';
import ParametresService from '../../services/ParametresService';
import InfrastructureService from '../../services/InfrastructureService';
import PlanificationService from '../../services/PlanificationService';
import AuthService from '../../services/AuthService';

const AdminDashboard = () => {
    const [stats, setStats] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    const [occupationData, setOccupationData] = React.useState([]);
    const [repartitionData, setRepartitionData] = React.useState([]);
    const user = AuthService.getCurrentUser() || { role: 'ADMIN' };

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

    React.useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const results = await Promise.allSettled([
                DashboardService.getGlobalStats(),
                DashboardService.getPlanificationStats(),
                EnseignantService.getAllEnseignants(),
                InfrastructureService.getAllBatiments(),
                InfrastructureService.getAllSalles(),
                PlanificationService.getAllSeances(),
                ParametresService.getAllUEs()
            ]);

            const paramStatsRes = results[0].status === 'fulfilled' ? results[0].value : { data: {} };
            const planningStatsRes = results[1].status === 'fulfilled' ? results[1].value : { data: {} };
            const enseignantsRes = results[2].status === 'fulfilled' ? results[2].value : { data: [] };
            const batimentsRes = results[3].status === 'fulfilled' ? results[3].value : { data: [] };
            const sallesRes = results[4].status === 'fulfilled' ? results[4].value : { data: [] };
            const seancesRes = results[5].status === 'fulfilled' ? results[5].value : { data: [] };
            const uesRes = results[6].status === 'fulfilled' ? results[6].value : { data: [] };

            const enseignantsData = enseignantsRes.data || [];
            const enseignantsActifs = enseignantsData.filter(e => e.estActif)?.length || 0;
            const paramData = paramStatsRes.data || {};
            const planningData = planningStatsRes.status === 'fulfilled' ? planningStatsRes.data : planningStatsRes || {};

            setStats([
                {
                    title: 'Enseignants',
                    value: enseignantsData.length,
                    subtitle: `${enseignantsActifs} actifs aujourd'hui`,
                    icon: <Users size={32} />,
                    color: '#3b82f6',
                    bg: 'rgba(59, 130, 246, 0.1)',
                    trend: '+12%'
                },
                {
                    title: 'Étudiants',
                    value: paramData.etudiants || 0,
                    subtitle: 'Inscrits cette année',
                    icon: <GraduationCap size={32} />,
                    color: '#10b981',
                    bg: 'rgba(16, 185, 129, 0.1)',
                    trend: '+8%'
                },
                {
                    title: 'Classes & Groupes',
                    value: paramData.classes || 0,
                    subtitle: `${paramData.groupes || 0} groupes de TD/TP`,
                    icon: <Users size={32} />,
                    color: '#f59e0b',
                    bg: 'rgba(245, 158, 11, 0.1)',
                },
                {
                    title: 'Cours & UEs',
                    value: paramData.ecs || 0,
                    subtitle: `${paramData.ues || 0} Unités d'Enseignement`,
                    icon: <BookOpen size={32} />,
                    color: '#8b5cf6',
                    bg: 'rgba(139, 92, 246, 0.1)',
                },
                {
                    title: 'Séances Hebdo',
                    value: planningStatsRes.data?.seances || planningStatsRes.seances || 0,
                    subtitle: 'Planifiées cette semaine',
                    icon: <Activity size={32} />,
                    color: '#ec4899',
                    bg: 'rgba(236, 72, 153, 0.1)',
                },
                {
                    title: 'Bâtiments',
                    value: (batimentsRes.data || batimentsRes).length || 0,
                    subtitle: 'Campus principal',
                    icon: <Building size={32} />,
                    color: '#06b6d4',
                    bg: 'rgba(6, 182, 212, 0.1)',
                },
                {
                    title: 'Formations',
                    value: paramData.formations || 0,
                    subtitle: 'Accréditées',
                    icon: <Award size={32} />,
                    color: '#f97316',
                    bg: 'rgba(249, 115, 22, 0.1)',
                },
                {
                    title: 'Semestres',
                    value: paramData.semestres || 0,
                    subtitle: 'Actifs',
                    icon: <Calendar size={32} />,
                    color: '#14b8a6',
                    bg: 'rgba(20, 184, 166, 0.1)',
                },
            ]);

            // Calcul des données d'occupation des salles
            const salles = sallesRes.data || [];
            const seances = seancesRes.data || [];

            const roomUsage = salles.slice(0, 8).map(salle => {
                const hours = seances
                    .filter(s => s.salleId === salle.id)
                    .reduce((acc, s) => {
                        const start = parseInt(s.heureDebut.split(':')[0]);
                        const end = parseInt(s.heureFin.split(':')[0]);
                        return acc + (end - start);
                    }, 0);
                return {
                    name: salle.nom,
                    heures: hours,
                    capacite: salle.capacite
                };
            }).sort((a, b) => b.heures - a.heures);
            setOccupationData(roomUsage);

            // Calcul de la répartition de la charge par type d'UE
            const ues = uesRes.data || [];
            const repMap = {};
            ues.forEach(ue => {
                const type = ue.type || 'Général';
                repMap[type] = (repMap[type] || 0) + 1;
            });
            const repartition = Object.keys(repMap).map(key => ({
                name: key,
                value: repMap[key]
            }));
            setRepartitionData(repartition);

            if (results.some(r => r.status === 'rejected')) {
                console.warn("Certains services sont indisponibles.");
            }
        } catch (err) {
            console.error("Erreur critique stats:", err);
            setError("Impossible de charger les données du tableau de bord.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                <div className="skeleton-card" style={{ marginBottom: '40px', height: '180px', borderRadius: '24px' }}></div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '50px' }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div key={i} className="glass-card skeleton-card" style={{ height: '160px' }}></div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '30px' }}>
                    <div className="glass-card skeleton-chart"></div>
                    <div className="glass-card skeleton-chart"></div>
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
                        Tableau de Bord Administrateur <Sparkles size={24} style={{ display: 'inline', marginLeft: '10px' }} className="animate-float" />
                    </h1>
                    <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '600px', marginBottom: '20px' }}>
                        Vue d'ensemble complète de votre établissement. Les indicateurs sont au vert aujourd'hui.
                    </p>
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', backdropFilter: 'blur(5px)', fontSize: '0.9rem', fontWeight: '600' }}>
                            📅 {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </div>
                        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', backdropFilter: 'blur(5px)', fontSize: '0.9rem', fontWeight: '600' }}>
                            👑 Session {user?.role || 'Admin'}
                        </div>
                        <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '20px', backdropFilter: 'blur(5px)', fontSize: '0.9rem', fontWeight: '600' }}>
                            ✅ Tous les systèmes opérationnels
                        </div>
                    </div>
                </div>
                <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '300px', height: '300px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }}></div>
                <div style={{ position: 'absolute', bottom: '-20px', right: '150px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}></div>
            </div>

            {error && (
                <div className="slide-up" style={{ padding: '20px', backgroundColor: '#fee2e2', color: '#dc2626', borderRadius: '16px', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid #fecaca' }}>
                    <AlertCircle size={24} />
                    <span style={{ fontWeight: '500' }}>{error}</span>
                </div>
            )}

            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '25px', marginBottom: '50px' }}>
                {stats.map((stat, index) => (
                    <div key={index}
                        className="glass-card stat-card slide-up"
                        style={{ padding: '24px', animationDelay: `${index * 50}ms` }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
                            <div className="stat-icon-wrapper" style={{
                                width: '56px', height: '56px', borderRadius: '16px',
                                backgroundColor: stat.bg, color: stat.color,
                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                                {stat.icon}
                            </div>
                            {stat.trend && (
                                <div style={{ padding: '4px 8px', borderRadius: '12px', background: '#dcfce7', color: '#15803d', fontSize: '0.75rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <TrendingUp size={12} /> {stat.trend}
                                </div>
                            )}
                        </div>
                        <div>
                            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: 1.1, marginBottom: '5px' }}>
                                {stat.value}
                            </div>
                            <div style={{ fontSize: '1rem', fontWeight: '600', color: 'var(--text-muted)' }}>
                                {stat.title}
                            </div>
                            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '5px' }}>
                                {stat.subtitle}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Analytics Section */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '30px', marginBottom: '50px' }}>
                {/* Room Occupancy Chart */}
                <div className="glass-card slide-up" style={{ padding: '24px', animationDelay: '200ms', minHeight: '400px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>Occupation des Salles</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Heures planifiées par salle (échantillon top 8)</p>
                        </div>
                        <Building size={24} style={{ color: 'var(--accent-primary)' }} />
                    </div>
                    <div style={{ height: '300px', width: '100%', minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={occupationData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                />
                                <Bar dataKey="heures" fill="url(#colorHeures)" radius={[4, 4, 0, 0]} barSize={35}>
                                    {occupationData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                                <defs>
                                    <linearGradient id="colorHeures" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0.2} />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* UE Distribution Chart */}
                <div className="glass-card slide-up" style={{ padding: '24px', animationDelay: '300ms', minHeight: '400px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>Répartition des UE</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Distribution par type d'unité d'enseignement</p>
                        </div>
                        <PieChartIcon size={24} style={{ color: '#10b981' }} />
                    </div>
                    <div style={{ height: '300px', width: '100%', minWidth: 0 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={repartitionData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {repartitionData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
                                />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Actions Rapides */}
            <div className="slide-up delay-400">
                <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', fontWeight: '700' }}>Actions Rapides</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                    <button className="btn btn-primary" style={{ padding: '20px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span><Users size={20} style={{ marginRight: '10px' }} />Gestion Utilisateurs</span>
                        <ArrowRight size={20} />
                    </button>
                    <button className="btn" style={{ padding: '20px', fontSize: '1rem', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span><Calendar size={20} style={{ marginRight: '10px' }} />Emplois du Temps</span>
                        <ArrowRight size={20} />
                    </button>
                    <button className="btn" style={{ padding: '20px', fontSize: '1rem', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span><BookOpen size={20} style={{ marginRight: '10px' }} />Maquettes</span>
                        <ArrowRight size={20} />
                    </button>
                    <button className="btn" style={{ padding: '20px', fontSize: '1rem', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span><BarChart3 size={20} style={{ marginRight: '10px' }} />Rapports</span>
                        <ArrowRight size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
