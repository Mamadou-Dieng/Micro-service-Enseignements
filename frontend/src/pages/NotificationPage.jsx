import React, { useState, useEffect } from 'react';
import {
    Bell, Check, Clock, Trash2, Mail, MailOpen, AlertCircle,
    Info, CheckCheck, RefreshCw, Layers, Calendar, ArrowRight,
    Trophy, Zap, ShieldCheck
} from 'lucide-react';
import PedagogiqueService from '../services/PedagogiqueService';
import AuthService from '../services/AuthService';

const NotificationPage = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL'); // ALL, UNREAD
    const user = AuthService.getCurrentUser();

    useEffect(() => {
        if (user?.id) {
            fetchNotifications(true);
            const interval = setInterval(() => fetchNotifications(false), 30000);
            return () => clearInterval(interval);
        }
    }, [user?.id]);

    const fetchNotifications = async (showLoading = false) => {
        try {
            if (showLoading) setLoading(true);
            const response = await PedagogiqueService.getNotifications(user.id);
            const data = Array.isArray(response.data) ? response.data : [];
            const sorted = data.sort((a, b) => new Date(b.date) - new Date(a.date));
            setNotifications(sorted);
        } catch (err) {
            console.error("Erreur chargement notifications:", err);
        } finally {
            if (showLoading) setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            await PedagogiqueService.markNotificationAsRead(id);
            setNotifications(notifications.map(n => n.id === id ? { ...n, lu: true } : n));
        } catch (err) {
            console.error(err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await PedagogiqueService.markAllNotificationsAsRead(user.id);
            setNotifications(notifications.map(n => ({ ...n, lu: true })));
        } catch (err) {
            console.error(err);
        }
    };

    const deleteNotification = async (id, e) => {
        e.stopPropagation();
        try {
            await PedagogiqueService.deleteNotification(id);
            setNotifications(notifications.filter(n => n.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const clearAll = async () => {
        if (!window.confirm("Voulez-vous vraiment supprimer toutes vos notifications ?")) return;
        try {
            await PedagogiqueService.clearAllNotifications(user.id);
            setNotifications([]);
        } catch (err) {
            console.error(err);
        }
    };

    const getTypeDetails = (type) => {
        switch (type) {
            case 'CHOIX_SOUMIS':
                return {
                    icon: <Layers size={18} />,
                    color: '#3b82f6',
                    bg: 'rgba(59, 130, 246, 0.1)',
                    label: 'Candidature'
                };
            case 'DECISION_PRISE':
                return {
                    icon: <ShieldCheck size={18} />,
                    color: '#10b981',
                    bg: 'rgba(16, 185, 129, 0.1)',
                    label: 'Décision'
                };
            case 'AFFECTATION_MANUELLE':
                return {
                    icon: <Zap size={18} />,
                    color: '#f59e0b',
                    bg: 'rgba(245, 158, 11, 0.1)',
                    label: 'Affectation'
                };
            default:
                return {
                    icon: <Bell size={18} />,
                    color: '#64748b',
                    bg: 'rgba(100, 116, 139, 0.1)',
                    label: 'Système'
                };
        }
    };

    const filteredNotifications = filter === 'UNREAD'
        ? notifications.filter(n => !n.lu)
        : notifications;

    const unreadCount = notifications.filter(n => !n.lu).length;

    if (loading && notifications.length === 0) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', flexDirection: 'column', gap: '20px' }}>
                <div className="loader"></div>
                <p style={{ color: 'var(--text-muted)', animation: 'pulse 1.5s infinite' }}>Chargement de vos messages...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }} className="fade-in">
            {/* Top Header Section */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                marginBottom: '30px',
                padding: '0 10px'
            }}>
                <div>
                    <h1 style={{
                        fontSize: '2.4rem',
                        fontWeight: '900',
                        marginBottom: '8px',
                        background: 'linear-gradient(45deg, var(--uasz-green-dark), var(--uasz-green))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '15px'
                    }}>
                        Notifications <div style={{
                            fontSize: '1rem',
                            background: 'var(--grad-primary)',
                            color: 'white',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            WebkitTextFillColor: 'initial'
                        }}>{unreadCount} nouvelles</div>
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Gérez vos alertes pédagogiques et administratives.</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                        className="btn"
                        onClick={() => fetchNotifications(true)}
                        style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: '8px', background: 'white' }}
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                    {notifications.length > 0 && (
                        <button
                            className="btn btn-primary"
                            onClick={markAllAsRead}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            <CheckCheck size={18} /> Tout marquer comme lu
                        </button>
                    )}
                </div>
            </div>

            {/* Filters and Actions Bar */}
            <div className="glass-card" style={{
                padding: '12px 24px',
                marginBottom: '20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderRadius: '16px'
            }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={() => setFilter('ALL')}
                        style={{
                            padding: '8px 20px',
                            borderRadius: '10px',
                            border: 'none',
                            background: filter === 'ALL' ? 'var(--grad-primary)' : 'transparent',
                            color: filter === 'ALL' ? 'white' : 'var(--text-muted)',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                        }}
                    >
                        Toutes
                    </button>
                    <button
                        onClick={() => setFilter('UNREAD')}
                        style={{
                            padding: '8px 20px',
                            borderRadius: '10px',
                            border: 'none',
                            background: filter === 'UNREAD' ? 'var(--grad-primary)' : 'transparent',
                            color: filter === 'UNREAD' ? 'white' : 'var(--text-muted)',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        Non lues {unreadCount > 0 && <span style={{ background: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '6px', fontSize: '0.7rem' }}>{unreadCount}</span>}
                    </button>
                </div>

                {notifications.length > 0 && (
                    <button
                        onClick={clearAll}
                        style={{
                            padding: '8px 16px',
                            color: '#ef4444',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.9rem',
                            fontWeight: '600'
                        }}
                    >
                        <Trash2 size={18} /> Tout supprimer
                    </button>
                )}
            </div>

            {/* Notifications List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '50px' }}>
                {filteredNotifications.length === 0 ? (
                    <div className="glass-card slide-up" style={{ padding: '80px', textAlign: 'center' }}>
                        <div style={{
                            width: '100px',
                            height: '100px',
                            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                            borderRadius: '30px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 24px',
                            color: '#cbd5e1'
                        }}>
                            <MailOpen size={50} />
                        </div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '10px' }}>C'est tout pour le moment !</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                            {filter === 'UNREAD' ? "Vous avez lu toutes vos notifications." : "Vous n'avez pas encore reçu de message."}
                        </p>
                    </div>
                ) : (
                    filteredNotifications.map((n, index) => {
                        const deets = getTypeDetails(n.type);
                        return (
                            <div
                                key={n.id}
                                onClick={() => !n.lu && markAsRead(n.id)}
                                className={`notification-card ${n.lu ? 'read' : 'unread'} slide-up`}
                                style={{
                                    animationDelay: `${index * 0.05}s`,
                                    background: n.lu ? 'white' : 'linear-gradient(to right, #f0fdf4, white)',
                                    padding: '20px 24px',
                                    borderRadius: '20px',
                                    border: n.lu ? '1px solid #f1f5f9' : '1px solid var(--uasz-green-light)',
                                    boxShadow: n.lu ? '0 4px 6px -1px rgba(0,0,0,0.02)' : '0 10px 15px -3px rgba(16, 185, 129, 0.1)',
                                    display: 'flex',
                                    gap: '20px',
                                    position: 'relative',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    overflow: 'hidden'
                                }}
                            >
                                {/* Unread Indicator Bar */}
                                {!n.lu && (
                                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: 'var(--grad-primary)' }}></div>
                                )}

                                {/* Icon Bagde */}
                                <div style={{
                                    width: '54px',
                                    height: '54px',
                                    borderRadius: '16px',
                                    backgroundColor: deets.bg,
                                    color: deets.color,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)'
                                }}>
                                    {deets.icon}
                                </div>

                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                        <div>
                                            <span style={{
                                                fontSize: '0.7rem',
                                                fontWeight: '800',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.05em',
                                                color: deets.color,
                                                marginBottom: '4px',
                                                display: 'block'
                                            }}>{deets.label}</span>
                                            <div style={{
                                                fontWeight: n.lu ? '600' : '800',
                                                fontSize: '1.15rem',
                                                color: 'var(--text-main)',
                                                lineHeight: 1.2
                                            }}>
                                                {n.message}
                                            </div>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-end',
                                            gap: '8px'
                                        }}>
                                            <span style={{
                                                fontSize: '0.8rem',
                                                color: 'var(--text-muted)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '5px',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                <Clock size={14} /> {new Date(n.date).toLocaleDateString()} à {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            <button
                                                onClick={(e) => deleteNotification(n.id, e)}
                                                className="icon-btn-delete"
                                                title="Supprimer"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <style>{`
                .notification-card:hover {
                    transform: translateX(5px) scale(1.01);
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
                }
                .notification-card.unread:hover {
                    box-shadow: 0 20px 25px -5px rgba(16, 185, 129, 0.15);
                }
                .icon-btn-delete {
                    background: transparent;
                    border: none;
                    color: #94a3b8;
                    cursor: pointer;
                    padding: 8px;
                    border-radius: 8px;
                    transition: all 0.2s;
                    opacity: 0;
                }
                .notification-card:hover .icon-btn-delete {
                    opacity: 1;
                }
                .icon-btn-delete:hover {
                    background: #fee2e2;
                    color: #ef4444;
                }
                .animate-spin {
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default NotificationPage;
