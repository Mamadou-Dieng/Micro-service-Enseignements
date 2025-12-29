import React, { useState, useEffect } from 'react';
import {
    LayoutDashboard,
    Building2,
    BookOpen,
    Users,
    GraduationCap,
    Calendar,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Bell,
    ClipboardList,
    FileText,
    PieChart,
    Clock,
    User,
    Search
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import PedagogiqueService from '../../services/PedagogiqueService';
import ParametresService from '../../services/ParametresService';
import AuthService from '../../services/AuthService';
import SearchService from '../../services/SearchService';
import ChangePasswordModal from '../common/ChangePasswordModal';

const MainLayout = ({ children }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [studentData, setStudentData] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const user = AuthService.getCurrentUser();
    const role = user?.role;

    const isAdmin = role === 'ADMIN';
    const isChef = role === 'CHEF_DEPARTEMENT';
    const isEnseignant = role === 'ENSEIGNANT';
    const isEtudiant = role === 'ETUDIANT';

    useEffect(() => {
        if (user?.id) {
            fetchUnreadCount();
            // Rafraîchir toutes les 30 secondes
            const interval = setInterval(fetchUnreadCount, 30000);
            return () => clearInterval(interval);
        }
    }, [user?.id]);

    useEffect(() => {
        if (isEtudiant && user?.id) {
            console.log('🔍 MainLayout: Chargement données étudiant pour user ID:', user.id);
            fetchStudentData();
        }
    }, [isEtudiant, user?.id]);

    const fetchStudentData = async () => {
        try {
            console.log('📡 MainLayout: Appel API getEtudiantByUserId...');
            const response = await ParametresService.getEtudiantByUserId(user.id);
            console.log('✅ MainLayout: Données étudiant reçues:', response.data);
            setStudentData(response.data);
        } catch (err) {
            console.error('❌ MainLayout: Erreur chargement données étudiant:', err);
        }
    };

    const fetchUnreadCount = async () => {
        try {
            const response = await PedagogiqueService.getNotifications(user.id);
            const unread = response.data.filter(n => !n.lu).length;
            setUnreadCount(unread);
        } catch (err) {
            console.error("Erreur notifications:", err);
        }
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm.trim().length >= 2) {
                handleSearch(searchTerm);
            } else {
                setSearchResults([]);
                setShowResults(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleSearch = async (query) => {
        setIsSearching(true);
        setShowResults(true);
        try {
            const response = await SearchService.globalSearch(query);
            setSearchResults(response.data);
        } catch (err) {
            console.error("Erreur lors de la recherche globale:", err);
        } finally {
            setIsSearching(false);
        }
    };

    const handleResultClick = (result) => {
        setShowResults(false);
        setSearchTerm('');
        navigate(result.link);
    };

    const menuItems = [
        // ... (reste du code menuItems inchangé)
        {
            name: 'Dashboard',
            icon: <LayoutDashboard size={20} />,
            path: '/dashboard',
            visible: true
        },
        {
            name: 'Infrastructure',
            icon: <Building2 size={20} />,
            path: '/infrastructure',
            visible: isAdmin || isChef,
            subItems: [
                { name: 'Bâtiments', path: '/infrastructure/batiments' },
                { name: 'Salles', path: '/infrastructure/salles' },
            ]
        },
        {
            name: 'Paramètres',
            icon: <Settings size={20} />,
            path: '/parametres',
            visible: isAdmin || isChef,
            subItems: [
                { name: 'Cycles', path: '/parametres/cycles' },
                { name: 'Niveaux', path: '/parametres/niveaux' },
                { name: 'Filières', path: '/parametres/filieres' },
                { name: 'Formations', path: '/parametres/formations' },
                { name: 'Classes', path: '/parametres/classes' },
                { name: 'Groupes', path: '/parametres/groupes' },
                { name: 'UE', path: '/parametres/ues' },
                { name: 'EC', path: '/parametres/ecs' },
                { name: 'Semestres', path: '/parametres/semestres' },
                { name: 'Étudiants', path: '/parametres/etudiants' },
            ]
        },
        {
            name: 'Pédagogie',
            icon: <BookOpen size={20} />,
            path: '/pedagogie',
            visible: true,
            subItems: [
                { name: 'Maquettes', path: '/pedagogie/maquettes', visible: true },
                { name: 'Voeux', path: '/pedagogie/voeux', visible: !isEtudiant && !isEnseignant },
                { name: 'Répartitions', path: '/pedagogie/repartitions', visible: !isEtudiant },
                { name: 'Enseignements', path: '/pedagogie/enseignements', visible: !isEtudiant && !isEnseignant },
            ].filter(s => s.visible)
        },
        {
            name: 'Planification',
            icon: <Calendar size={20} />,
            path: '/planification',
            visible: true,
            subItems: [
                { name: 'Séances', path: '/planification/seances', visible: !isEtudiant },
                { name: 'Emploi du Temps', path: '/planification/emplois', visible: !isEtudiant },
                { name: 'Mon Emploi', path: '/planification/enseignant', visible: isEnseignant },
                { name: 'Mon Emploi (Etudiant)', path: '/planification/etudiant', visible: isEtudiant },
                { name: 'Déroulements', path: '/planification/deroulements', visible: !isEtudiant },
            ].filter(s => s.visible)
        },
        {
            name: 'Enseignants',
            icon: <Users size={20} />,
            path: '/enseignants',
            visible: isAdmin || isChef,
            subItems: [
                { name: 'Tous les Enseignants', path: '/enseignants' },
                { name: 'PER', path: '/enseignants/per' },
                { name: 'Vacataires', path: '/enseignants/vacataires' },
            ]
        }
    ].filter(item => item.visible);

    const handleLogout = () => {
        AuthService.logout();
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
            {/* Sidebar */}
            <div style={{
                width: isCollapsed ? '88px' : '280px',
                background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)', // Premium Dark Gradient
                color: '#f1f5f9',
                transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                display: 'flex',
                flexDirection: 'column',
                position: 'fixed',
                height: '100vh',
                zIndex: 1000,
                boxShadow: '4px 0 24px rgba(0,0,0,0.4)', // Deep shadow
                borderRight: '1px solid rgba(255,255,255,0.05)',
                backdropFilter: 'blur(10px)'
            }}>
                {/* Logo Section */}
                <div style={{
                    padding: '30px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: isCollapsed ? 'center' : 'space-between',
                }}>
                    {!isCollapsed && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--grad-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <GraduationCap size={20} color="var(--uasz-green-dark)" />
                            </div>
                            <span style={{ fontWeight: '800', fontSize: '1.25rem', letterSpacing: '-0.02em', color: 'white' }}>
                                UASZ<span style={{ color: 'var(--uasz-accent)' }}>.edu</span>
                            </span>
                        </div>
                    )}
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)}
                        style={{
                            background: 'rgba(255,255,255,0.05)',
                            border: 'none',
                            color: 'white',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            transition: 'var(--transition-fast)'
                        }}
                    >
                        {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    </button>
                </div>

                {/* Navigation Section */}
                <nav style={{ flex: 1, padding: '10px 16px', overflowY: 'auto' }}>
                    {menuItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        return (
                            <div key={item.path} style={{ marginBottom: '4px' }}>
                                <Link
                                    to={item.path}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '12px 14px',
                                        borderRadius: '14px',
                                        color: isActive ? 'white' : 'rgba(255,255,255,0.6)',
                                        background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        backdropFilter: isActive ? 'blur(10px)' : 'none',
                                        transition: 'var(--transition-base)',
                                        justifyContent: isCollapsed ? 'center' : 'flex-start',
                                        gap: '12px',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}
                                >
                                    {isActive && (
                                        <div style={{ position: 'absolute', left: 0, width: '4px', height: '20px', background: 'var(--grad-accent)', borderRadius: '0 4px 4px 0' }} />
                                    )}
                                    <div style={{
                                        color: isActive ? 'var(--uasz-accent)' : 'inherit',
                                        transform: isActive ? 'scale(1.1)' : 'scale(1)',
                                        transition: 'var(--transition-base)'
                                    }}>
                                        {item.icon}
                                    </div>
                                    {!isCollapsed && <span style={{ fontWeight: isActive ? '600' : '500', fontSize: '0.95rem' }}>{item.name}</span>}
                                </Link>

                                {!isCollapsed && item.subItems && (isActive || item.subItems.some(s => location.pathname === s.path)) && (
                                    <div style={{ paddingLeft: '40px', marginTop: '6px', marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                        {item.subItems.map(sub => {
                                            const isSubActive = location.pathname === sub.path;
                                            return (
                                                <Link
                                                    key={sub.path}
                                                    to={sub.path}
                                                    style={{
                                                        padding: '8px 12px',
                                                        fontSize: '0.85rem',
                                                        color: isSubActive ? 'white' : 'rgba(255,255,255,0.4)',
                                                        transition: 'var(--transition-fast)',
                                                        fontWeight: isSubActive ? '600' : '400',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '10px',
                                                        borderRadius: '8px',
                                                        background: isSubActive ? 'rgba(255,255,255,0.05)' : 'transparent'
                                                    }}
                                                >
                                                    <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: isSubActive ? 'var(--uasz-accent)' : 'currentColor' }} />
                                                    {sub.name}
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </nav>

                {/* User Section / Logout */}
                <div style={{
                    padding: '24px 16px',
                    background: 'rgba(0,0,0,0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                }}>
                    {!isCollapsed && (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            marginBottom: '4px',
                            background: 'rgba(255,255,255,0.05)',
                            padding: '10px',
                            borderRadius: '12px'
                        }}>
                            <div style={{
                                width: '38px',
                                height: '38px',
                                borderRadius: '10px',
                                background: 'var(--grad-accent)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--uasz-green-dark)',
                                fontWeight: '800',
                                fontSize: '1.1rem'
                            }}>
                                {isEtudiant && studentData
                                    ? studentData.prenom?.charAt(0).toUpperCase()
                                    : user?.username?.charAt(0).toUpperCase() || 'U'}
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <div style={{ fontSize: '0.9rem', fontWeight: '600', color: 'white', whiteSpace: 'nowrap' }}>
                                    {isEtudiant && studentData ? `${studentData.prenom} ${studentData.nom}` : user?.username}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', whiteSpace: 'nowrap' }}>{user?.role}</div>
                            </div>
                        </div>
                    )}
                    <button
                        onClick={() => setIsPasswordModalOpen(true)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '12px',
                            borderRadius: '12px',
                            border: 'none',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            color: '#3b82f6',
                            cursor: 'pointer',
                            width: '100%',
                            justifyContent: isCollapsed ? 'center' : 'flex-start',
                            gap: '15px',
                            transition: 'var(--transition)'
                        }}
                    >
                        <Settings size={20} />
                        {!isCollapsed && <span style={{ fontWeight: '600' }}>Mot de passe</span>}
                    </button>
                    <button
                        onClick={handleLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '12px',
                            borderRadius: '12px',
                            border: 'none',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            color: '#ef4444',
                            cursor: 'pointer',
                            width: '100%',
                            justifyContent: isCollapsed ? 'center' : 'flex-start',
                            gap: '15px',
                            transition: 'var(--transition)'
                        }}
                    >
                        <LogOut size={20} />
                        {!isCollapsed && <span style={{ fontWeight: '600' }}>Déconnexion</span>}
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div style={{
                flex: 1,
                marginLeft: isCollapsed ? '88px' : '280px',
                transition: 'var(--transition-base)',
                padding: '0'
            }}>
                {/* Header */}
                <header
                    className="glass-card"
                    style={{
                        height: '80px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0 40px',
                        position: 'sticky',
                        top: '20px',
                        margin: '0 20px',
                        zIndex: 900,
                        border: '1px solid var(--glass-border)'
                    }}
                >
                    <div className="modern-search-wrapper" style={{ maxWidth: '400px', position: 'relative' }}>
                        <Search size={18} className="modern-search-icon" style={{ color: 'var(--uasz-green)' }} />
                        <input
                            type="text"
                            placeholder="Recherche globale..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onFocus={() => searchTerm && setShowResults(true)}
                            className="modern-search-bar"
                            style={{
                                background: 'rgba(255, 255, 255, 0.4)',
                                fontSize: '0.9rem',
                                paddingLeft: '3.4rem'
                            }}
                        />

                        {showResults && (
                            <div className="search-results-dropdown glass-card" style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                right: 0,
                                marginTop: '10px',
                                maxHeight: '400px',
                                overflowY: 'auto',
                                zIndex: 1000,
                                padding: '10px',
                                border: '1px solid var(--glass-border)',
                                animation: 'slideDown 0.2s ease-out'
                            }}>
                                {isSearching ? (
                                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        Recherche en cours...
                                    </div>
                                ) : searchResults.length > 0 ? (
                                    searchResults.map((result, index) => (
                                        <div
                                            key={`${result.type}-${result.id}-${index}`}
                                            onClick={() => handleResultClick(result)}
                                            style={{
                                                padding: '12px 16px',
                                                borderRadius: '10px',
                                                cursor: 'pointer',
                                                transition: 'var(--transition-fast)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                marginBottom: '4px',
                                                backgroundColor: 'rgba(255,255,255,0.5)'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.8)'}
                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.5)'}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--uasz-green-dark)' }}>{result.label}</span>
                                                <span style={{
                                                    fontSize: '0.7rem',
                                                    fontWeight: '800',
                                                    padding: '2px 8px',
                                                    borderRadius: '6px',
                                                    backgroundColor: 'var(--uasz-accent)',
                                                    color: 'var(--uasz-green-dark)'
                                                }}>
                                                    {result.type}
                                                </span>
                                            </div>
                                            {result.subLabel && (
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>{result.subLabel}</span>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        Aucun résultat pour "{searchTerm}"
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'white',
                            padding: '10px 18px',
                            borderRadius: '12px',
                            border: '1.5px solid var(--border-light)',
                            boxShadow: 'var(--shadow-sm)'
                        }}>
                            <Calendar size={18} color="var(--uasz-green)" />
                            <span style={{ fontWeight: '700', color: 'var(--uasz-green-dark)', fontSize: '0.85rem' }}>Session: 2024-2025</span>
                        </div>

                        <div style={{ height: '32px', width: '1.5px', background: 'var(--border-light)' }}></div>

                        <button
                            onClick={() => navigate('/notifications')}
                            style={{
                                background: 'white',
                                border: '1.5px solid var(--border-light)',
                                padding: '10px',
                                borderRadius: '12px',
                                color: 'var(--text-muted)',
                                cursor: 'pointer',
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'var(--transition-fast)'
                            }}
                        >
                            <Bell size={22} color={unreadCount > 0 ? 'var(--uasz-green)' : 'currentColor'} />
                            {unreadCount > 0 && (
                                <span style={{
                                    position: 'absolute',
                                    top: '-6px',
                                    right: '-6px',
                                    backgroundColor: '#ef4444',
                                    color: 'white',
                                    fontSize: '0.7rem',
                                    fontWeight: '800',
                                    padding: '2px 6px',
                                    borderRadius: '10px',
                                    minWidth: '18px',
                                    height: '18px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                    border: '1.5px solid white'
                                }}>
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {isAdmin && (
                            <button
                                onClick={() => navigate('/admin/users')}
                                className="btn"
                                style={{
                                    background: 'var(--grad-primary)',
                                    color: 'white',
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    fontSize: '0.9rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    boxShadow: 'var(--shadow-md)'
                                }}
                            >
                                <Users size={18} />
                                Gestion Users
                            </button>
                        )}
                    </div>
                </header>

                {/* Page Content */}
                <main style={{ padding: '40px', maxWidth: '1600px', margin: '0 auto' }}>
                    {children}
                </main>
            </div>

            <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />
        </div>
    );
};

export default MainLayout;
