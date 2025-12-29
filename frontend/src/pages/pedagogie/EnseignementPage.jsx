import React, { useState, useEffect } from 'react';
import { Search, Book, Users, Clock, MoreVertical, Plus, PlusCircle, Trash2, Edit3, GraduationCap, Layers } from 'lucide-react';
import ParametresService from '../../services/ParametresService';
import PedagogiqueService from '../../services/PedagogiqueService';

const EnseignementPage = () => {
    const [enseignements, setEnseignements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Metadata for form
    const [classes, setClasses] = useState([]);
    const [ecs, setEcs] = useState([]);
    const [groupes, setGroupes] = useState([]);

    // Modal State
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        id: null,
        classeId: '',
        ecId: '',
        groupeId: ''
    });
    const [autoConfig, setAutoConfig] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        fetchEnseignements();
        fetchMetadata();
    }, []);

    const fetchEnseignements = async () => {
        try {
            setLoading(true);
            const response = await PedagogiqueService.getAllEnseignements();
            setEnseignements(response.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMetadata = async () => {
        try {
            const [classesRes, ecsRes, groupesRes] = await Promise.all([
                ParametresService.getAllClasses(),
                ParametresService.getAllECs(),
                ParametresService.getAllGroupes()
            ]);
            setClasses(classesRes.data || []);
            setEcs(ecsRes.data || []);
            setGroupes(groupesRes.data || []);
        } catch (err) {
            console.error("Erreur métadonnées", err);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleEdit = (enseignement) => {
        setFormData({
            id: enseignement.id,
            classeId: enseignement.classeId || '',
            ecId: enseignement.ecId || '',
            groupeId: enseignement.groupeId || ''
        });
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Êtes-vous sûr de vouloir supprimer cet enseignement ?")) {
            try {
                await PedagogiqueService.deleteEnseignement(id);
                fetchEnseignements();
                alert("✅ Enseignement supprimé !");
            } catch (err) {
                console.error(err);
                alert("Erreur lors de la suppression.");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (autoConfig && !isEditing) {
                const ec = ecs.find(item => String(item.id) === String(formData.ecId));
                if (!ec) {
                    alert("EC non trouvé.");
                    return;
                }

                const selectedClasseId = parseInt(formData.classeId);
                const classGroupes = groupes.filter(g => String(g.classeId) === String(selectedClasseId));

                const creationPromises = [];

                // 1. CM - Classe entière
                if (ec.vhcm > 0) {
                    creationPromises.push(PedagogiqueService.createEnseignement({
                        classeId: selectedClasseId,
                        ecId: ec.id,
                        groupeId: null
                    }));
                }

                // 2. TD/TP - Par groupe
                if (ec.vhtd > 0 || ec.vhtp > 0) {
                    classGroupes.forEach(g => {
                        creationPromises.push(PedagogiqueService.createEnseignement({
                            classeId: selectedClasseId,
                            ecId: ec.id,
                            groupeId: g.id
                        }));
                    });
                }

                if (creationPromises.length === 0) {
                    alert("Aucune configuration possible (Volumes horaires de l'EC à 0).");
                    return;
                }

                await Promise.all(creationPromises);
                alert(`✅ ${creationPromises.length} enseignements créés automatiquement !`);
            } else {
                const payload = {
                    classeId: formData.classeId ? parseInt(formData.classeId) : null,
                    ecId: parseInt(formData.ecId),
                    groupeId: formData.groupeId ? parseInt(formData.groupeId) : null
                };

                if (!payload.classeId && !payload.groupeId) {
                    alert("Veuillez sélectionner au moins une Classe ou un Groupe.");
                    return;
                }

                if (isEditing) {
                    await PedagogiqueService.updateEnseignement(formData.id, payload);
                    alert("✅ Enseignement mis à jour !");
                } else {
                    await PedagogiqueService.createEnseignement(payload);
                    alert("✅ Enseignement créé avec succès !");
                }
            }

            setShowModal(false);
            setIsEditing(false);
            setAutoConfig(false);
            setFormData({ id: null, classeId: '', ecId: '', groupeId: '' });
            fetchEnseignements();
        } catch (err) {
            console.error(err);
            alert("Erreur lors de l'opération.");
        }
    };

    const filteredEnseignements = enseignements.filter(enseignement => {
        const classeNom = classes.find(c => String(c.id) === String(enseignement.classeId))?.nom || '';
        const ecLibelle = ecs.find(ec => String(ec.id) === String(enseignement.ecId))?.libelle || '';
        const ecCode = ecs.find(ec => String(ec.id) === String(enseignement.ecId))?.code || '';
        const groupeNom = groupes.find(g => String(g.id) === String(enseignement.groupeId))?.nom || '';

        const searchLower = searchTerm.toLowerCase();

        return (
            classeNom.toLowerCase().includes(searchLower) ||
            ecLibelle.toLowerCase().includes(searchLower) ||
            ecCode.toLowerCase().includes(searchLower) ||
            groupeNom.toLowerCase().includes(searchLower)
        );
    });

    const stats = {
        total: enseignements.length,
        classes: new Set(enseignements.map(e => e.classeId)).size,
        ecs: new Set(enseignements.map(e => e.ecId)).size,
        groups: enseignements.filter(e => e.groupeId).length
    };

    return (
        <div className="fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {/* Vibrant Header Section */}
            <div className="premium-header hvr-premium" style={{
                background: 'var(--grad-pedagogie)',
                padding: '2.5rem',
                marginBottom: '2.5rem',
                border: 'none',
            }}>
                <div style={{ position: 'relative', zIndex: 2 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                                <div style={{ background: 'var(--grad-accent)', padding: '10px', borderRadius: '12px' }}>
                                    <GraduationCap size={28} color="var(--uasz-green-dark)" />
                                </div>
                                <h1 style={{ color: 'white', fontSize: '2.4rem', margin: 0, letterSpacing: '-0.04em' }}>Planification des Enseignements</h1>
                            </div>
                            <p style={{ opacity: 0.85, fontSize: '1.1rem', maxWidth: '600px' }}>
                                Modélisez la structure pédagogique en associant les EC aux classes et groupes d'étudiants.
                            </p>
                        </div>
                        <button
                            className="btn"
                            style={{
                                background: 'white',
                                color: 'var(--uasz-green-dark)',
                                padding: '12px 24px',
                                borderRadius: '16px',
                                fontWeight: '700',
                                boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}
                            onClick={() => { setIsEditing(false); setFormData({ id: null, classeId: '', ecId: '', groupeId: '' }); setShowModal(true); }}
                        >
                            <PlusCircle size={22} /> Nouveau Plan
                        </button>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginTop: '3rem' }}>
                        {[
                            { label: 'Enseignements', value: stats.total, icon: <Layers size={20} />, color: 'rgba(255,255,255,0.15)' },
                            { label: 'Classes Impactées', value: stats.classes, icon: <Users size={20} />, color: 'rgba(255,255,255,0.15)' },
                            { label: 'Modules (EC)', value: stats.ecs, icon: <Book size={20} />, color: 'rgba(255,255,255,0.15)' },
                            { label: 'TD/TP Groupes', value: stats.groups, icon: <Users size={20} />, color: 'var(--uasz-accent)' },
                        ].map((stat, i) => (
                            <div key={i} style={{
                                background: stat.color === 'var(--uasz-accent)' ? stat.color : 'rgba(255,255,255,0.1)',
                                backdropFilter: 'blur(10px)',
                                padding: '1.5rem',
                                borderRadius: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '15px',
                                border: '1px solid rgba(255,255,255,0.1)',
                                color: stat.color === 'var(--uasz-accent)' ? 'var(--uasz-green-dark)' : 'white'
                            }}>
                                <div style={{ fontSize: '1.8rem', opacity: 0.9 }}>{stat.icon}</div>
                                <div>
                                    <div style={{ fontSize: '0.8rem', opacity: 0.7, textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>{stat.label}</div>
                                    <div style={{ fontSize: '1.5rem', fontWeight: '800' }}>{stat.value}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                {/* Abstract shapes */}
                <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '400px', height: '400px', borderRadius: '50%', background: 'white', opacity: 0.03 }} />
                <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '300px', height: '300px', borderRadius: '50%', background: 'var(--uasz-accent)', opacity: 0.05 }} />
            </div>

            {/* Content Section */}
            <div className="card glass-card hvr-premium" style={{ border: 'none', marginBottom: '40px' }}>
                <div style={{ padding: '2rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                    <div className="modern-search-wrapper" style={{ flex: '0 1 450px', width: '100%', minWidth: '200px' }}>
                        <Search size={20} className="modern-search-icon" />
                        <input
                            type="text"
                            placeholder="Filtrer par classe, EC ou code..."
                            className="modern-search-bar"
                            style={{ background: 'rgba(255, 255, 255, 0.4)', fontSize: '0.95rem' }}
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ background: '#f1f5f9', padding: '10px 15px', borderRadius: '12px', fontSize: '0.9rem', color: '#64748b', fontWeight: '600' }}>
                            Affichage: {filteredEnseignements.length} entrées
                        </div>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: '#f8fafc' }}>
                            <tr>
                                <th style={{ padding: '1.5rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: '800' }}>#</th>
                                <th style={{ padding: '1.5rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: '800' }}>Classe / Cohorte</th>
                                <th style={{ padding: '1.5rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: '800' }}>Élément Constitutif (EC)</th>
                                <th style={{ padding: '1.5rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: '800' }}>Groupe Spécifique</th>
                                <th style={{ padding: '1.5rem', textAlign: 'right', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', fontWeight: '800' }}>Gestion</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '5rem' }}>
                                    <div className="loader"></div>
                                    <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontWeight: '600' }}>Synchronisation des enseignements...</p>
                                </td></tr>
                            ) : filteredEnseignements.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '5rem' }}>
                                    <div style={{ opacity: 0.2, marginBottom: '1.5rem' }}><Layers size={64} /></div>
                                    <p style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-muted)' }}>Aucun plan d'enseignement trouvé.</p>
                                </td></tr>
                            ) : filteredEnseignements.map(e => (
                                <tr key={e.id} className="hvr-grow" style={{ borderBottom: '1px solid var(--border-light)', transition: 'var(--transition-base)' }}>
                                    <td style={{ padding: '1.5rem', color: 'var(--text-muted)', fontWeight: '600' }}>#{e.id}</td>
                                    <td style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.1)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Users size={18} />
                                            </div>
                                            <span style={{ fontWeight: '800', fontSize: '1.05rem', color: 'var(--uasz-green-dark)' }}>
                                                {classes.find(c => String(c.id) === String(e.classeId))?.nom || (e.classeId ? `ID ${e.classeId}` : '-')}
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'var(--bg-main)', color: 'var(--uasz-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-light)' }}>
                                                <Book size={20} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '800', fontSize: '1rem', color: '#1e293b' }}>{ecs.find(ec => String(ec.id) === String(e.ecId))?.libelle || `ID ${e.ecId}`}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>{ecs.find(ec => String(ec.id) === String(e.ecId))?.code}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.5rem' }}>
                                        {e.groupeId ? (
                                            <div style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                background: 'var(--grad-accent)',
                                                padding: '6px 14px',
                                                borderRadius: '20px',
                                                fontWeight: '800',
                                                fontSize: '0.8rem',
                                                color: 'var(--uasz-green-dark)',
                                                boxShadow: '0 4px 10px rgba(255, 215, 0, 0.2)'
                                            }}>
                                                <Layers size={14} /> {groupes.find(g => String(g.id) === String(e.groupeId))?.nom || `ID ${e.groupeId}`}
                                            </div>
                                        ) : (
                                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: '600', fontStyle: 'italic' }}>
                                                <Users size={14} /> Promo Entière
                                            </div>
                                        )}
                                    </td>
                                    <td style={{ padding: '1.5rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                            <button
                                                className="btn"
                                                style={{ background: '#f8fafc', color: '#2563eb', padding: '10px', borderRadius: '12px', border: '1px solid #e2e8f0', width: '42px', height: '42px' }}
                                                onClick={() => handleEdit(e)}
                                                title="Modifier"
                                            >
                                                <Edit3 size={18} />
                                            </button>
                                            <button
                                                className="btn"
                                                style={{ background: '#fef2f2', color: '#dc2626', padding: '10px', borderRadius: '12px', border: '1px solid #fee2e2', width: '42px', height: '42px' }}
                                                onClick={() => handleDelete(e.id)}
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
            </div>

            {/* Modal - Modernized with new styles */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content fade-in" style={{ maxWidth: '550px', borderRadius: '24px' }} onClick={e => e.stopPropagation()}>
                        <div className="modal-header" style={{ background: 'var(--grad-primary)', padding: '2rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '12px' }}>
                                    <PlusCircle size={24} color="white" />
                                </div>
                                <h3 style={{ margin: 0, color: 'white', fontSize: '1.4rem' }}>{isEditing ? 'Modifier l\'Enseignement' : 'Nouvel Enseignement'}</h3>
                            </div>
                            <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body" style={{ padding: '2rem' }}>
                                <div className="form-group">
                                    <label className="modern-label">Élément Constitutif (EC)</label>
                                    <select name="ecId" className="modern-select" value={formData.ecId} onChange={handleInputChange} required style={{ border: '2px solid var(--border-light)' }}>
                                        <option value="">Sélectionner un module EC</option>
                                        {ecs.map(ec => (
                                            <option key={ec.id} value={ec.id}>{ec.libelle} ({ec.code})</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <div className="form-group">
                                        <label className="modern-label">Classe Target</label>
                                        <select
                                            name="classeId"
                                            className="modern-select"
                                            value={formData.classeId}
                                            onChange={handleInputChange}
                                            required={autoConfig}
                                            style={{ border: '2px solid var(--border-light)' }}
                                        >
                                            <option value="">Choisir la classe</option>
                                            {classes.map(c => (
                                                <option key={c.id} value={c.id}>{c.nom}</option>
                                            ))}
                                        </select>
                                    </div>
                                    {!autoConfig && (
                                        <div className="form-group">
                                            <label className="modern-label">Groupe (Sélection)</label>
                                            <select
                                                name="groupeId"
                                                className="modern-select"
                                                value={formData.groupeId}
                                                onChange={handleInputChange}
                                                style={{ border: '2px solid var(--border-light)' }}
                                            >
                                                <option value="">Promo Entière</option>
                                                {groupes.filter(g => !formData.classeId || String(g.classeId) === String(formData.classeId)).map(g => (
                                                    <option key={g.id} value={g.id}>{g.nom}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>

                                {!isEditing && (
                                    <div style={{
                                        marginTop: '1.5rem',
                                        padding: '1.5rem',
                                        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                                        borderRadius: '16px',
                                        border: '1px solid #bbf7d0',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontWeight: '800', color: '#166534', position: 'relative', zIndex: 1 }}>
                                            <input
                                                type="checkbox"
                                                checked={autoConfig}
                                                onChange={e => setAutoConfig(e.target.checked)}
                                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                                            />
                                            <span style={{ fontSize: '1.05rem' }}>Configuration Automatique Intelligente</span>
                                        </label>
                                        <p style={{ fontSize: '0.85rem', color: '#166534', marginTop: '10px', fontWeight: '500', lineHeight: '1.5', opacity: 0.9 }}>
                                            Le système créera automatiquement les créneaux CM (Classe entière) et les TD/TP (par Groupe) selon les spécifications de l'EC sélectionné.
                                        </p>
                                        <Clock size={40} style={{ position: 'absolute', right: '-10px', bottom: '-10px', opacity: 0.1, transform: 'rotate(-15deg)' }} />
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer" style={{ padding: '1.5rem 2rem', background: '#f8fafc' }}>
                                <button type="button" className="btn" style={{ background: 'white', color: 'var(--text-muted)', border: '1.5px solid var(--border-light)' }} onClick={() => setShowModal(false)}>Annuler</button>
                                <button
                                    type="submit"
                                    className="btn"
                                    style={{ background: 'var(--grad-primary)', minWidth: '160px', boxShadow: '0 8px 16px rgba(15, 81, 50, 0.2)' }}
                                >
                                    {isEditing ? 'Confirmer les modifications' : 'Lancer la création'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .loader {
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid var(--uasz-green);
                    border-radius: 50%;
                    width: 40px;
                    height: 40px;
                    animation: spin 1s linear infinite;
                    margin: 0 auto;
                }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

                /* Custom CSS variables for gradients */
                :root {
                    --grad-primary: linear-gradient(135deg, hsl(153, 68%, 20%) 0%, hsl(160, 84%, 40%) 100%);
                    --grad-accent: linear-gradient(135deg, #ffeb3b 0%, #ffd700 100%); /* Example yellow gradient */
                }

                /* Modern form elements */
                .modern-label {
                    display: block;
                    margin-bottom: 0.6rem;
                    font-weight: 700;
                    color: var(--text-color);
                    font-size: 0.9rem;
                }

                /* Checkbox styling */

                /* Checkbox styling */
                input[type="checkbox"] {
                    -webkit-appearance: none;
                    -moz-appearance: none;
                    appearance: none;
                    width: 22px;
                    height: 22px;
                    border: 2px solid #16a34a;
                    border-radius: 6px;
                    background-color: white;
                    display: inline-block;
                    position: relative;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                input[type="checkbox"]:checked {
                    background-color: #16a34a;
                    border-color: #16a34a;
                }

                input[type="checkbox"]:checked::before {
                    content: '';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 6px;
                    height: 12px;
                    border: solid white;
                    border-width: 0 3px 3px 0;
                    transform: translate(-50%, -50%) rotate(45deg);
                }

                /* Hover effect for table rows */
                .hvr-grow {
                    display: table-row;
                    vertical-align: middle;
                    transform: translateZ(0);
                    box-shadow: 0 0 1px rgba(0, 0, 0, 0);
                    backface-visibility: hidden;
                    -moz-osx-font-smoothing: grayscale;
                    transition-duration: 0.3s;
                    transition-property: transform;
                }
                .hvr-grow:hover {
                    transform: scale(1.005);
                    background-color: #fcfdfe; /* Lighter background on hover */
                    box-shadow: 0 4px 15px rgba(0,0,0,0.05);
                }
            `}</style>
        </div>
    );
};

export default EnseignementPage;
