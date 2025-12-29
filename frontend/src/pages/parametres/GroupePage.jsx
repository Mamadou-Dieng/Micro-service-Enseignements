import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Search, GraduationCap, Info, XCircle, X } from 'lucide-react';
import ParametresService from '../../services/ParametresService';
import Modal from '../../components/common/Modal';

const GroupePage = () => {
    const [groupes, setGroupes] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedClasse, setSelectedClasse] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newGroupe, setNewGroupe] = useState({ nom: '', classeId: '' });
    const [error, setError] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [groupesRes, classesRes] = await Promise.all([
                ParametresService.getAllGroupes(),
                ParametresService.getAllClasses()
            ]);
            setGroupes(groupesRes.data);
            setClasses(classesRes.data);
            setError(null);
        } catch (error) {
            setError("Erreur lors du chargement des données.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (groupe) => {
        setNewGroupe({
            id: groupe.id,
            nom: groupe.nom,
            classeId: groupe.classe?.id.toString()
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Voulez-vous vraiment supprimer ce groupe ?")) {
            try {
                await ParametresService.deleteGroupe(id);
                alert("✅ Groupe supprimé avec succès !");
                loadData();
            } catch (err) {
                console.error("Erreur de suppression:", err);
                const message = err.response?.data?.message || err.message || "Erreur inconnue";
                alert(`❌ Erreur lors de la suppression : ${message}`);
                setError(`Erreur lors de la suppression : ${message}`);
            }
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const dataToSave = {
                nom: newGroupe.nom,
                classe: classes.find(c => c.id === parseInt(newGroupe.classeId))
            };

            if (newGroupe.id) {
                await ParametresService.updateGroupe(newGroupe.id, dataToSave);
            } else {
                await ParametresService.createGroupe(dataToSave);
            }
            loadData();
            setIsModalOpen(false);
            setNewGroupe({ nom: '', classeId: '' });
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
        }
    };

    const filteredGroupes = groupes.filter(g => {
        const matchesSearch = g.nom?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesClasse = !selectedClasse || g.classe?.id === parseInt(selectedClasse);
        return matchesSearch && matchesClasse;
    });

    return (
        <div className="fade-in" style={{ padding: '0 10px' }}>
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '40px',
                background: 'linear-gradient(to right, #052c1b, #0f5132)',
                padding: '40px',
                borderRadius: '24px',
                color: 'white',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                        <div style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '15px', backdropFilter: 'blur(10px)' }}>
                            <Users size={32} color="var(--uasz-accent)" />
                        </div>
                        <h1 style={{ color: 'white', margin: 0, fontSize: '2.2rem', letterSpacing: '-0.5px' }}>Groupes</h1>
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', maxWidth: '500px' }}>
                        Gérez les groupes de TD/TP associés aux classes.
                    </p>
                </div>
                <button className="btn" style={{ backgroundColor: 'var(--uasz-accent)', color: 'white', display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold' }} onClick={() => {
                    setNewGroupe({ nom: '', classeId: '' });
                    setIsModalOpen(true);
                }}>
                    <Plus size={20} /> Nouveau Groupe
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#ef4444', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <XCircle size={20} /> {error}
                </div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '24px',
                marginBottom: '40px'
            }}>
                <div className="card glass-effect" style={{ padding: '24px', border: '1px solid var(--border-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Users size={20} />
                        </div>
                        <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Total Groupes</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: '800' }}>
                        {groupes.length}
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', marginLeft: '10px', fontWeight: '400' }}>Groupes</span>
                    </div>
                </div>

                <div className="card glass-effect" style={{ padding: '24px', border: '1px solid var(--border-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <GraduationCap size={20} />
                        </div>
                        <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Classes</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: '800' }}>
                        {classes.length}
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', marginLeft: '10px', fontWeight: '400' }}>Classes</span>
                    </div>
                </div>
            </div>

            <div className="card" style={{ padding: '30px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
                    <h3 style={{ margin: 0 }}>Liste des Groupes</h3>
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        <select
                            className="modern-select"
                            value={selectedClasse}
                            onChange={(e) => setSelectedClasse(e.target.value)}
                            style={{ minWidth: '200px' }}
                        >
                            <option value="">Toutes les classes</option>
                            {classes.map(c => (
                                <option key={c.id} value={c.id}>{c.nom}</option>
                            ))}
                        </select>
                        <div className="modern-search-wrapper">
                            <input
                                type="text"
                                className="modern-search-bar"
                                placeholder="Rechercher un groupe..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <Search size={22} className="modern-search-icon" />
                        </div>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                <th style={{ padding: '10px 20px' }}>ID</th>
                                <th style={{ padding: '10px' }}>Nom du Groupe</th>
                                <th style={{ padding: '10px' }}>Classe Associée</th>
                                <th style={{ padding: '10px' }}>Formation</th>
                                <th style={{ padding: '10px 20px' }} className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px' }}><div className="loader"></div></td></tr>
                            ) : filteredGroupes.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>
                                    <Info size={48} style={{ opacity: 0.2, marginBottom: '15px' }} />
                                    <p>Aucun groupe trouvé</p>
                                </td></tr>
                            ) : filteredGroupes.map((groupe) => (
                                <tr key={groupe.id} className="hvr-grow" style={{
                                    backgroundColor: 'white',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                                    borderRadius: '12px',
                                    transition: 'var(--transition)'
                                }}>
                                    <td style={{ padding: '20px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
                                        #{String(groupe.id).padStart(3, '0')}
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--uasz-green)' }}></div>
                                            <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>{groupe.nom}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px', color: 'var(--text-main)', fontWeight: '600' }}>
                                        {groupe.classe?.nom || 'N/A'}
                                    </td>
                                    <td style={{ padding: '20px', color: 'var(--text-muted)' }}>
                                        {groupe.classe?.formation?.nom || 'N/A'}
                                    </td>
                                    <td style={{ padding: '20px', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                                            <button
                                                className="btn"
                                                style={{ width: '38px', height: '38px', padding: 0, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '10px' }}
                                                onClick={() => handleEdit(groupe)}
                                                title="Modifier"
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                className="btn"
                                                style={{ width: '38px', height: '38px', padding: 0, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '10px' }}
                                                onClick={() => handleDelete(groupe.id)}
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

            {/* Modal de création/édition */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={newGroupe.id ? 'Modifier le Groupe' : 'Nouveau Groupe'}
                footer={(
                    <>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button type="submit" form="groupe-form" className="btn btn-primary">{newGroupe.id ? 'Enregistrer' : 'Créer'}</button>
                    </>
                )}
            >
                <form id="groupe-form" onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="modern-label">Nom du groupe</label>
                        <input required type="text" className="modern-input" placeholder="ex: Groupe A" value={newGroupe.nom} onChange={e => setNewGroupe({ ...newGroupe, nom: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="modern-label">Classe Associée</label>
                        <select required className="modern-select" value={newGroupe.classeId} onChange={e => setNewGroupe({ ...newGroupe, classeId: e.target.value })}>
                            <option value="">Sélectionner la classe...</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                        </select>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default GroupePage;
