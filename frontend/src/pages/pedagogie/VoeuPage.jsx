import React, { useState, useEffect } from 'react';
import {
    Plus, Search, CheckCircle, Clock, Trash2, Send, Filter, Check, X,
    MessageSquare, User as UserIcon, BookOpen, AlertCircle, Info, Hash
} from 'lucide-react';
import PedagogiqueService from '../../services/PedagogiqueService';
import ParametresService from '../../services/ParametresService';
import EnseignantService from '../../services/EnseignantService';
import AuthService from '../../services/AuthService';

const VoeuPage = () => {
    const [voeux, setVoeux] = useState([]);
    const [ecs, setEcs] = useState([]);
    const [enseignants, setEnseignants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('MES_VOEUX');

    // Form State
    const [formData, setFormData] = useState({
        ecId: '',
        enseignantId: '', // Visible/Used for Admin only
        selectedTypes: [], // Array of Types: CM, TD, TP
        commentaire: ''
    });

    const user = AuthService.getCurrentUser();
    const isAdmin = user?.role === 'ADMIN';
    const isChef = user?.role === 'CHEF_DEPARTEMENT';
    const canSeeAll = isAdmin || isChef;

    useEffect(() => {
        // Définir l'onglet par défaut selon le rôle
        if (canSeeAll) {
            setActiveTab('TOUS_LES_VOEUX');
        }
    }, [canSeeAll]);

    useEffect(() => {
        fetchData();
        // Rafraîchir toutes les 30 secondes pour une expérience temps réel
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, [activeTab]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [voeuxRes, ecRes, ensRes] = await Promise.all([
                PedagogiqueService.getAllVoeux(),
                ParametresService.getAllECs(),
                (isAdmin || isChef) ? EnseignantService.getAllEnseignants() : Promise.resolve({ data: [] })
            ]);

            const ecsData = ecRes.data || [];
            const ensData = ensRes.data || [];

            // Enrichir les voeux avec les objets complets pour le rendu
            const enrichedVoeux = (voeuxRes.data || []).map(v => ({
                ...v,
                ec: ecsData.find(e => e.id === v.ecId),
                enseignant: ensData.find(e => e.id === v.enseignantId)
            }));

            setVoeux(enrichedVoeux);
            setEcs(ecsData);
            setEnseignants(ensData);
            setError(null);
        } catch (err) {
            console.error("Erreur fetch:", err);
            setError("Impossible de charger les données. Veuillez vérifier votre connexion.");
        } finally {
            setLoading(false);
        }
    };

    const handleTypeToggle = (type) => {
        setFormData(prev => ({
            ...prev,
            selectedTypes: prev.selectedTypes.includes(type)
                ? prev.selectedTypes.filter(t => t !== type)
                : [...prev.selectedTypes, type]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.selectedTypes.length === 0) {
            alert("Veuillez sélectionner au moins un type d'enseignement (CM, TD ou TP).");
            return;
        }

        try {
            setLoading(true);
            const targetEnseignantId = isAdmin ? formData.enseignantId : (user?.enseignantId || 1);

            await PedagogiqueService.submitVoeu(
                targetEnseignantId,
                formData.ecId,
                formData.selectedTypes,
                formData.commentaire,
                isAdmin // isAdminAction = true if role is Admin
            );

            fetchData();
            setIsModalOpen(false);
            setFormData({ ecId: '', enseignantId: '', selectedTypes: [], commentaire: '' });
            alert(isAdmin ? "✅ Vœux affectés et validés avec succès !" : "✅ Vos vœux ont été soumis avec succès !");
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de la soumission.");
        } finally {
            setLoading(false);
        }
    };

    const handleValidate = async (id) => {
        try {
            await PedagogiqueService.validerVoeu(id);
            fetchData();
        } catch (err) {
            setError("Erreur lors de la validation.");
        }
    };

    const handleRefuse = async (id) => {
        if (!window.confirm("Refuser ce vœu ?")) return;
        try {
            await PedagogiqueService.refuserVoeu(id);
            fetchData();
        } catch (err) {
            setError("Erreur lors du refus.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Supprimer ce vœu ?")) return;
        try {
            await PedagogiqueService.deleteVoeu(id);
            fetchData();
        } catch (err) {
            setError("Erreur lors de la suppression.");
        }
    };

    const displayVoeux = activeTab === 'MES_VOEUX'
        ? voeux.filter(v => v.enseignantId === user?.enseignantId)
        : voeux;

    const stats = {
        total: displayVoeux.length,
        valides: displayVoeux.filter(v => v.statut === 'VALIDE').length,
        attente: displayVoeux.filter(v => v.statut === 'SOUMIS').length,
    };

    return (
        <div className="fade-in" style={{ paddingBottom: '40px' }}>
            {/* Error Banner */}
            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    <AlertCircle size={20} />
                    <div style={{ flex: 1 }}>{error}</div>
                    <button onClick={() => fetchData()} style={{ background: 'white', border: '1px solid #fca5a5', padding: '4px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600' }}>Réessayer</button>
                    <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#b91c1c' }}>✕</button>
                </div>
            )}

            {/* Header Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '0.5rem', background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Gestion des Vœux
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                        {isAdmin ? "Pilotez les affectations et validez les souhaits des enseignants." : "Exprimez vos souhaits pour le semestre à venir."}
                    </p>
                </div>

                <div style={{ display: 'flex', gap: '1.2rem', alignItems: 'center' }}>
                    {canSeeAll && (
                        <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '5px', borderRadius: '15px', border: '1px solid var(--border-light)' }}>
                            <button
                                onClick={() => setActiveTab('MES_VOEUX')}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    backgroundColor: activeTab === 'MES_VOEUX' ? 'white' : 'transparent',
                                    color: activeTab === 'MES_VOEUX' ? 'var(--uasz-green-dark)' : 'var(--text-muted)',
                                    fontWeight: '700',
                                    fontSize: '0.9rem',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: activeTab === 'MES_VOEUX' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
                                }}
                            >
                                Mes Vœux
                            </button>
                            <button
                                onClick={() => setActiveTab('TOUS_LES_VOEUX')}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    border: 'none',
                                    cursor: 'pointer',
                                    backgroundColor: activeTab === 'TOUS_LES_VOEUX' ? 'white' : 'transparent',
                                    color: activeTab === 'TOUS_LES_VOEUX' ? 'var(--uasz-green-dark)' : 'var(--text-muted)',
                                    fontWeight: '700',
                                    fontSize: '0.9rem',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    boxShadow: activeTab === 'TOUS_LES_VOEUX' ? '0 4px 12px rgba(0,0,0,0.1)' : 'none'
                                }}
                            >
                                Tous les Vœux
                            </button>
                        </div>
                    )}
                    <button
                        className="btn btn-primary"
                        onClick={() => setIsModalOpen(true)}
                        style={{ padding: '12px 24px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: 'var(--shadow-lg)' }}
                    >
                        <Plus size={20} /> {isAdmin ? "Affecter un Enseignant" : "Nouvelle Demande"}
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '25px', marginBottom: '35px' }}>
                <div className="card" style={{ borderLeft: '6px solid #6366f1', background: 'linear-gradient(to bottom right, white, #f8fafc)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '800', letterSpacing: '0.05em', marginBottom: '8px' }}>POSTULATIONS RÉÇUES</div>
                            <div style={{ fontSize: '2rem', fontWeight: '900' }}>{stats.total}</div>
                        </div>
                        <div style={{ padding: '12px', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '12px', color: '#6366f1' }}>
                            <BookOpen size={24} />
                        </div>
                    </div>
                </div>
                <div className="card" style={{ borderLeft: '6px solid var(--success)', background: 'linear-gradient(to bottom right, white, #f0fdf4)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '800', letterSpacing: '0.05em', marginBottom: '8px' }}>CHOIX VALIDÉS</div>
                            <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--success)' }}>{stats.valides}</div>
                        </div>
                        <div style={{ padding: '12px', background: 'rgba(34, 197, 94, 0.1)', borderRadius: '12px', color: 'var(--success)' }}>
                            <CheckCircle size={24} />
                        </div>
                    </div>
                </div>
                <div className="card" style={{ borderLeft: '6px solid var(--warning)', background: 'linear-gradient(to bottom right, white, #fffbeb)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: '800', letterSpacing: '0.05em', marginBottom: '8px' }}>DOSSIERS EN ATTENTE</div>
                            <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--warning)' }}>{stats.attente}</div>
                        </div>
                        <div style={{ padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', color: 'var(--warning)' }}>
                            <Clock size={24} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            <div className="card" style={{ padding: '0', borderRadius: '20px', overflow: 'hidden', border: '1px solid var(--border-light)', boxShadow: 'var(--shadow-md)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid var(--border-light)' }}>
                            {(activeTab === 'TOUS_LES_VOEUX' || isAdmin) && <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Enseignant</th>}
                            <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Enseignement</th>
                            <th style={{ padding: '1.2rem', textAlign: 'center', color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Type</th>
                            <th style={{ padding: '1.2rem', textAlign: 'center', color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Statut</th>
                            <th style={{ padding: '1.2rem', textAlign: 'right', color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '4rem' }}>
                                <div className="spinner"></div>
                                <div style={{ marginTop: '15px', color: 'var(--text-muted)', fontWeight: '600' }}>Synchronisation des données...</div>
                            </td></tr>
                        ) : displayVoeux.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '4rem' }}>
                                <div style={{ opacity: 0.3, marginBottom: '15px' }}><Search size={48} /></div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '1.1rem', fontWeight: '600' }}>Aucun vœu trouvé.</div>
                            </td></tr>
                        ) : displayVoeux.map(v => (
                            <tr key={v.id} className="table-row-premium" style={{ borderBottom: '1px solid var(--border-light)', transition: 'background-color 0.2s' }}>
                                {(activeTab === 'TOUS_LES_VOEUX' || isAdmin) && (
                                    <td style={{ padding: '1.2rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontWeight: '700' }}>
                                                {v.enseignant?.prenom?.charAt(0)}{v.enseignant?.nom?.charAt(0)}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '700', fontSize: '1rem' }}>{v.enseignant?.prenom} {v.enseignant?.nom}</div>
                                                <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
                                                    <span style={{ fontSize: '0.7rem', color: 'var(--uasz-green)', fontWeight: '700', textTransform: 'uppercase' }}>{v.enseignant?.grade || 'GRADE N/A'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                )}
                                <td style={{ padding: '1.2rem' }}>
                                    <div style={{ fontWeight: '700', fontSize: '1rem' }}>{v.ec?.libelle || "EC #" + v.ecId}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Info size={14} /> {v.ec?.ue?.formation?.nom || "Non spécifié"}
                                    </div>
                                    {v.commentaire && (
                                        <div style={{ marginTop: '8px', padding: '6px 10px', background: '#f8fafc', borderRadius: '6px', fontSize: '0.75rem', color: '#64748b', border: '1px solid #e2e8f0', maxWidth: '250px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '2px', fontWeight: '700' }}>
                                                <MessageSquare size={12} /> Note de l'Enseignant
                                            </div>
                                            {v.commentaire}
                                        </div>
                                    )}
                                </td>
                                <td style={{ padding: '1.2rem', textAlign: 'center' }}>
                                    <span style={{
                                        backgroundColor: v.type === 'CM' ? '#f0f9ff' : v.type === 'TD' ? '#f5f3ff' : '#ecfdf5',
                                        color: v.type === 'CM' ? '#0369a1' : v.type === 'TD' ? '#6d28d9' : '#047857',
                                        padding: '6px 14px',
                                        borderRadius: '10px',
                                        fontSize: '0.8rem',
                                        fontWeight: '800',
                                        border: '1px solid' + (v.type === 'CM' ? '#e0f2fe' : v.type === 'TD' ? '#ede9fe' : '#d1fae5')
                                    }}>
                                        {v.type}
                                    </span>
                                </td>
                                <td style={{ padding: '1.2rem', textAlign: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        {v.statut === 'VALIDE' ? (
                                            <span style={{ color: '#15803d', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', backgroundColor: '#dcfce7', padding: '6px 14px', borderRadius: '12px' }}>
                                                <CheckCircle size={16} /> Validé
                                            </span>
                                        ) : v.statut === 'REFUSE' ? (
                                            <span style={{ color: '#b91c1c', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', backgroundColor: '#fee2e2', padding: '6px 14px', borderRadius: '12px' }}>
                                                <X size={16} /> Refusé
                                            </span>
                                        ) : (
                                            <span style={{ color: '#9a3412', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '700', backgroundColor: '#fef3c7', padding: '6px 14px', borderRadius: '12px' }}>
                                                <Clock size={16} /> En attente
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                        {canSeeAll && v.statut === 'SOUMIS' && (
                                            <>
                                                <button
                                                    className="btn-icon"
                                                    onClick={() => handleValidate(v.id)}
                                                    style={{ border: 'none', background: 'var(--success)', color: 'white', padding: '8px', borderRadius: '10px' }}
                                                    title="Valider ce choix"
                                                >
                                                    <Check size={18} />
                                                </button>
                                                <button
                                                    className="btn-icon"
                                                    onClick={() => handleRefuse(v.id)}
                                                    style={{ border: 'none', background: '#eab308', color: 'white', padding: '8px', borderRadius: '10px' }}
                                                    title="Refuser ce choix"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </>
                                        )}
                                        <button
                                            className="btn-icon"
                                            onClick={() => handleDelete(v.id)}
                                            style={{ border: '1.5px solid #fee2e2', background: 'white', color: '#ef4444', padding: '8px', borderRadius: '10px' }}
                                            title="Supprimer"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Premium Modal */}
            {isModalOpen && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
                    <div className="card scale-in" style={{ width: '550px', padding: '0', borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}>
                        <div style={{ padding: '2rem', borderBottom: '1px solid #f1f5f9', background: 'linear-gradient(to right, #f8fafc, white)', borderRadius: '24px 24px 0 0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ padding: '10px', background: 'var(--grad-primary)', borderRadius: '12px', color: 'white' }}>
                                        <Send size={24} />
                                    </div>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>{isAdmin ? "Affecter un Cours" : "Soumettre un Vœu"}</h2>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} style={{ padding: '2rem' }}>
                            {isAdmin && (
                                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                    <label className="modern-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <UserIcon size={16} /> Enseignant Bénéficiaire
                                    </label>
                                    <select
                                        required
                                        className="modern-select"
                                        value={formData.enseignantId}
                                        onChange={e => setFormData({ ...formData, enseignantId: e.target.value })}
                                        style={{ height: '52px', fontSize: '1rem', fontWeight: '600' }}
                                    >
                                        <option value="">Sélectionner l'enseignant...</option>
                                        {enseignants.map(ens => (
                                            <option key={ens.id} value={ens.id}>{ens.prenom} {ens.nom} ({ens.matricule})</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="modern-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <BookOpen size={16} /> Élément Constitutif (EC)
                                </label>
                                <select
                                    required
                                    className="modern-select"
                                    value={formData.ecId}
                                    onChange={e => setFormData({ ...formData, ecId: e.target.value, selectedTypes: [] })}
                                    style={{ height: '52px' }}
                                >
                                    <option value="">Sélectionner une matière...</option>
                                    {ecs.map(ec => (
                                        <option key={ec.id} value={ec.id}>{ec.libelle} — {ec.ue?.formation?.nom || 'Formation N/A'}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label className="modern-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Hash size={16} /> Types d'Enseignement (Plusieurs choix possibles)
                                </label>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '10px' }}>
                                    {['CM', 'TD', 'TP'].map(t => {
                                        const isAlreadyTaken = voeux.some(v =>
                                            String(v.ecId) === String(formData.ecId) &&
                                            v.type === t &&
                                            v.statut === 'VALIDE'
                                        );
                                        const isSelected = formData.selectedTypes.includes(t);

                                        return (
                                            <div
                                                key={t}
                                                onClick={() => !isAlreadyTaken && handleTypeToggle(t)}
                                                style={{
                                                    flex: 1,
                                                    padding: '16px',
                                                    borderRadius: '16px',
                                                    cursor: isAlreadyTaken ? 'not-allowed' : 'pointer',
                                                    border: '2px solid' + (isSelected ? ' var(--uasz-green)' : isAlreadyTaken ? '#e2e8f0' : '#f1f5f9'),
                                                    backgroundColor: isSelected ? '#f0fdf4' : isAlreadyTaken ? '#f1f5f9' : '#fafafa',
                                                    color: isSelected ? 'var(--uasz-green-dark)' : isAlreadyTaken ? '#94a3b8' : '#64748b',
                                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    gap: '5px',
                                                    transform: isSelected ? 'translateY(-2px)' : 'none',
                                                    boxShadow: isSelected ? '0 10px 15px -3px rgba(34, 197, 94, 0.2)' : 'none',
                                                    opacity: isAlreadyTaken ? 0.6 : 1,
                                                    position: 'relative'
                                                }}
                                            >
                                                <div style={{ fontWeight: '800', fontSize: '1.1rem', textDecoration: isAlreadyTaken ? 'line-through' : 'none' }}>{t}</div>
                                                {isAlreadyTaken ? (
                                                    <div style={{ fontSize: '0.65rem', fontWeight: '800', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px', textAlign: 'center' }}>
                                                        Affectation<br />validée
                                                    </div>
                                                ) : isSelected ? (
                                                    <CheckCircle size={20} />
                                                ) : (
                                                    <Plus size={20} />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="modern-label" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <MessageSquare size={16} /> Commentaire / Justification
                                </label>
                                <textarea
                                    className="modern-input"
                                    placeholder="Précisez vos disponibilités ou contraintes particulières..."
                                    value={formData.commentaire}
                                    onChange={e => setFormData({ ...formData, commentaire: e.target.value })}
                                    style={{ height: '100px', borderRadius: '15px', resize: 'none', padding: '15px' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1.2rem', marginTop: '2.5rem' }}>
                                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#f1f5f9', color: '#64748b', borderRadius: '15px' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    style={{ flex: 1, padding: '16px', borderRadius: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                                >
                                    <Send size={20} /> {isAdmin ? "Confirmer l'Affectation" : "Envoyer ma Demande"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .table-row-premium:hover {
                    background-color: #f8fafc;
                }
                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 4px solid rgba(0,0,0,0.1);
                    border-left-color: var(--uasz-green);
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                .scale-in {
                    animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }
                @keyframes scaleIn {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default VoeuPage;
