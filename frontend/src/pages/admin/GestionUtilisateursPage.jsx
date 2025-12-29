import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import AuthService from '../../services/AuthService';
import { Users, Search, RefreshCw, KeyRound, ShieldAlert } from 'lucide-react';

const GestionUtilisateursPage = () => {
    const location = useLocation();
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(location.state?.email || '');
    const [resetEmail, setResetEmail] = useState(location.state?.email || '');
    const [newPassword, setNewPassword] = useState('');
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text: '' }

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const response = await AuthService.getAllUsers();
            setUsers(response.data);
            setFilteredUsers(response.data);
        } catch (err) {
            console.error("Erreur chargement utilisateurs:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const lowerSearch = searchTerm.toLowerCase();
        const filtered = users.filter(u =>
            u.username.toLowerCase().includes(lowerSearch) ||
            u.email.toLowerCase().includes(lowerSearch) ||
            u.role.toLowerCase().includes(lowerSearch)
        );
        setFilteredUsers(filtered);
    }, [searchTerm, users]);

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!resetEmail || !newPassword) return;

        try {
            await AuthService.resetPassword(resetEmail, newPassword);
            setMessage({ type: 'success', text: `Mot de passe réinitialisé pour ${resetEmail}` });
            setResetEmail('');
            setNewPassword('');
            // Clear message after 3s
            setTimeout(() => setMessage(null), 3000);
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: "Erreur lors de la réinitialisation. Vérifiez l'email." });
        }
    };

    const selectUserForReset = (email) => {
        setResetEmail(email);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="fade-in">
            <div className="premium-header hvr-premium" style={{
                background: 'var(--grad-uasz)',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                marginBottom: '2rem',
                border: 'none',
            }}>
                <div style={{ padding: '15px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '15px', backdropFilter: 'blur(10px)', color: 'white' }}>
                    <Users size={32} />
                </div>
                <div>
                    <h1 style={{ margin: 0, fontSize: '2.4rem', color: 'white' }}>Gestion des Utilisateurs</h1>
                    <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.1rem' }}>Administration des comptes et réinitialisation des accès</p>
                </div>
            </div>

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '2rem',
                alignItems: 'start'
            }}>
                {/* Formulaire de Reset */}
                <div className="card glass-card hvr-premium" style={{ flex: '1 1 350px', position: 'sticky', top: '120px', overflow: 'hidden', border: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
                        <div style={{ padding: '8px', backgroundColor: '#fee2e2', borderRadius: '8px', color: '#ef4444' }}>
                            <KeyRound size={20} />
                        </div>
                        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Réinitialisation Admin</h2>
                    </div>

                    {message && (
                        <div style={{
                            padding: '1rem',
                            borderRadius: '8px',
                            marginBottom: '1rem',
                            backgroundColor: message.type === 'success' ? '#dcfce7' : '#fee2e2',
                            color: message.type === 'success' ? '#16a34a' : '#ef4444',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}>
                            {message.type === 'success' ? <RefreshCw size={18} /> : <ShieldAlert size={18} />}
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleResetPassword}>
                        <div className="form-group">
                            <label className="modern-label">Email de l'utilisateur</label>
                            <input
                                required
                                type="email"
                                className="modern-input"
                                value={resetEmail}
                                onChange={e => setResetEmail(e.target.value)}
                                placeholder="utilisateur@uasz.sn"
                            />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Nouveau mot de passe</label>
                            <input
                                required
                                type="text"
                                className="modern-input"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="Nouveau mot de passe"
                            />
                            <small style={{ color: 'var(--text-muted)', marginTop: '5px', display: 'block' }}>
                                L'ancien mot de passe n'est pas requis.
                            </small>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                            Réinitialiser le mot de passe
                        </button>
                    </form>
                </div>

                <div className="card glass-card hvr-premium" style={{ flex: '2 1 600px', border: 'none', minWidth: '0', overflow: 'hidden' }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1.5rem',
                        flexWrap: 'wrap',
                        gap: '20px'
                    }}>
                        <h2 style={{ margin: 0, fontSize: '1.4rem', color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Annuaire Utilisateurs</h2>
                        <div className="modern-search-wrapper" style={{ flex: '0 1 350px', width: '100%', minWidth: '200px' }}>
                            <Search size={18} className="modern-search-icon" />
                            <input
                                type="text"
                                className="modern-search-bar"
                                placeholder="Rechercher un compte..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                style={{ background: 'rgba(255, 255, 255, 0.4)' }}
                            />
                        </div>
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Utilisateur</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Role</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Statut</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</td></tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Aucun utilisateur trouvé.</td></tr>
                            ) : filteredUsers.map(user => (
                                <tr key={user.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: '600' }}>{user.username}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            fontSize: '0.8rem',
                                            backgroundColor: user.role === 'ADMIN' ? '#fee2e2' : '#e0f2fe',
                                            color: user.role === 'ADMIN' ? '#ef4444' : '#0369a1',
                                            fontWeight: '600'
                                        }}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            color: user.enabled ? '#16a34a' : '#ef4444',
                                            display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem'
                                        }}>
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: user.enabled ? '#16a34a' : '#ef4444' }}></div>
                                            {user.enabled ? 'Actif' : 'Inactif'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <button
                                            className="btn"
                                            onClick={() => selectUserForReset(user.email)}
                                            style={{ backgroundColor: '#f1f5f9', fontSize: '0.85rem', padding: '6px 12px' }}
                                        >
                                            <KeyRound size={14} style={{ marginRight: '5px' }} /> Reset
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default GestionUtilisateursPage;
