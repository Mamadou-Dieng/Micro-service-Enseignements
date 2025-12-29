import React, { useState, useEffect } from 'react';
import { DoorOpen, Plus, Edit, Trash2, Search, Building2, Users } from 'lucide-react';
import InfrastructureService from '../../services/InfrastructureService';
import Modal from '../../components/common/Modal';

const SallePage = () => {
    const [salles, setSalles] = useState([]);
    const [batiments, setBatiments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedSalle, setSelectedSalle] = useState(null);
    const [formData, setFormData] = useState({ numero: '', capacite: 0, batimentId: '' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [sallesRes, batimentsRes] = await Promise.all([
                InfrastructureService.getAllSalles(),
                InfrastructureService.getAllBatiments()
            ]);
            setSalles(sallesRes.data || []);
            setBatiments(batimentsRes.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement des données', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (salle = null) => {
        if (salle) {
            setSelectedSalle(salle);
            setFormData({
                numero: salle.numero,
                capacite: salle.capacite,
                batimentId: salle.batiment?.id || ''
            });
        } else {
            setSelectedSalle(null);
            setFormData({ numero: '', capacite: 0, batimentId: batiments[0]?.id || '' });
        }
        setIsModalOpen(true);
    };

    const handleOpenDeleteModal = (salle) => {
        setSelectedSalle(salle);
        setIsDeleteModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submitting Salle. Mode:", selectedSalle ? "Update" : "Create", "Data:", formData);
        try {
            const dataToSave = {
                ...formData,
                batiment: { id: formData.batimentId }
            };
            delete dataToSave.batimentId;

            if (selectedSalle) {
                console.log("Updating Salle ID:", selectedSalle.id);
                if (!selectedSalle.id) throw new Error("ID de salle manquant");
                await InfrastructureService.updateSalle(selectedSalle.id, dataToSave);
            } else {
                console.log("Creating new Salle");
                await InfrastructureService.createSalle(dataToSave);
            }
            setIsModalOpen(false);
            loadData();
            alert("✅ Enregistrement réussi !");
        } catch (error) {
            console.error('Erreur lors de l\'enregistrement', error);
            alert(`❌ Erreur lors de l'enregistrement : ${error.response?.data?.message || error.message}`);
        }
    };

    const handleDelete = async () => {
        console.log("Attempting delete for Salle ID:", selectedSalle?.id);
        if (!selectedSalle?.id) {
            alert("❌ Erreur: ID de salle manquant");
            return;
        }

        try {
            await InfrastructureService.deleteSalle(selectedSalle.id);
            console.log("Delete successful");
            alert("✅ Salle supprimée avec succès !");
            setIsDeleteModalOpen(false);
            loadData();
        } catch (error) {
            console.error('Erreur lors de la suppression', error);
            const message = error.response?.data?.message || error.message || "Erreur inconnue";
            alert(`❌ Erreur lors de la suppression : ${message}`);
        }
    };

    const filteredSalles = salles.filter(s =>
        s.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.batiment?.nom.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in" style={{ padding: '0 10px' }}>
            <div className="premium-header hvr-premium" style={{
                background: 'var(--grad-infra)', /* Blue theme for infra */
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '20px',
                marginBottom: '40px',
                padding: '40px',
                color: 'white',
                border: 'none',
            }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                        <div style={{ padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '15px', backdropFilter: 'blur(10px)' }}>
                            <DoorOpen size={32} color="var(--uasz-accent)" />
                        </div>
                        <h1 style={{ color: 'white', margin: 0, fontSize: '2.2rem', letterSpacing: '-0.5px' }}>Salles de Cours</h1>
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', maxWidth: '500px' }}>
                        Inventaire et configuration détaillée des espaces physiques d'apprentissage.
                    </p>
                </div>
                <button
                    className="btn"
                    onClick={() => handleOpenModal()}
                    style={{
                        backgroundColor: 'var(--uasz-accent)',
                        color: 'var(--uasz-green-dark)',
                        padding: '12px 24px',
                        borderRadius: '14px',
                        fontSize: '1rem',
                        fontWeight: '700',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.2)',
                        transition: 'transform 0.2s'
                    }}
                >
                    <Plus size={20} style={{ marginRight: '8px' }} />
                    Nouvelle Salle
                </button>
            </div>

            <div className="card glass-card hvr-premium" style={{ padding: '30px', border: 'none', marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '20px' }}>
                    <h3 style={{ margin: 0, color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Répertoire des Salles</h3>
                    <div className="modern-search-wrapper" style={{ flex: '0 1 400px', width: '100%', minWidth: '200px' }}>
                        <Search size={22} className="modern-search-icon" />
                        <input
                            type="text"
                            className="modern-search-bar"
                            placeholder="Rechercher une salle ou un bâtiment..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ background: 'rgba(255, 255, 255, 0.4)' }}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                <th style={{ padding: '10px 25px' }}>ID</th>
                                <th style={{ padding: '10px' }}>Numéro / Code</th>
                                <th style={{ padding: '10px' }}>Bâtiment</th>
                                <th style={{ padding: '10px' }} className="text-center">Capacité</th>
                                <th style={{ padding: '10px 25px' }} className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px' }}><div className="loader"></div></td></tr>
                            ) : filteredSalles.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>
                                    <DoorOpen size={48} style={{ opacity: 0.2, marginBottom: '15px' }} />
                                    <p>Aucune salle répertoriée</p>
                                </td></tr>
                            ) : filteredSalles.map((salle) => (
                                <tr key={salle.id} className="hvr-grow" style={{
                                    backgroundColor: 'white',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                                    borderRadius: '12px',
                                    transition: 'var(--transition)'
                                }}>
                                    <td style={{ padding: '20px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
                                        #{String(salle.id).padStart(3, '0')}
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ padding: '8px', backgroundColor: '#f0fdf4', borderRadius: '8px', color: 'var(--uasz-green)' }}>
                                                <DoorOpen size={18} />
                                            </div>
                                            <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>Salle {salle.numero}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)', fontWeight: '500' }}>
                                            <Building2 size={16} color="var(--uasz-green)" style={{ opacity: 0.7 }} />
                                            {salle.batiment?.nom || 'Non assigné'}
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px' }} className="text-center">
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                            <Users size={16} color="#3b82f6" />
                                            <span style={{ fontWeight: '800', color: '#1e40af' }}>{salle.capacite}</span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>places</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                                            <button
                                                className="btn"
                                                style={{ width: '38px', height: '38px', padding: 0, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '10px' }}
                                                onClick={() => handleOpenModal(salle)}
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                className="btn"
                                                style={{ width: '38px', height: '38px', padding: 0, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '10px' }}
                                                onClick={() => handleOpenDeleteModal(salle)}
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

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={selectedSalle ? 'Modifier la Salle' : 'Ajouter une Salle'}
                footer={(
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', width: '100%' }}>
                        <button className="btn" style={{ backgroundColor: '#f1f5f9', color: '#475569' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button className="btn btn-primary" onClick={handleSubmit}>Enregistrer les modifications</button>
                    </div>
                )}
            >
                <form onSubmit={handleSubmit} style={{ padding: '10px' }}>
                    <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '15px', marginBottom: '20px', border: '1px solid var(--border-light)' }}>
                        <h4 style={{ marginBottom: '15px', fontSize: '1rem', color: 'var(--uasz-green)' }}>Rattachement</h4>
                        <div className="form-group">
                            <label className="modern-label">Bâtiment</label>
                            <select
                                className="modern-select"
                                value={formData.batimentId}
                                onChange={(e) => setFormData({ ...formData, batimentId: e.target.value })}
                                required
                            >
                                <option value="">Sélectionnez un bâtiment</option>
                                {batiments.map(b => (
                                    <option key={b.id} value={b.id}>{b.nom}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '15px', border: '1px solid var(--border-light)' }}>
                        <h4 style={{ marginBottom: '15px', fontSize: '1rem', color: 'var(--uasz-green)' }}>Caractéristiques</h4>
                        <div className="form-group">
                            <label className="modern-label">Numéro / Nom de Salle</label>
                            <input
                                type="text"
                                className="modern-input"
                                placeholder="Ex: A1, TP-INFO..."
                                value={formData.numero}
                                onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Capacité (Nombre de places)</label>
                            <input
                                type="number"
                                className="modern-input"
                                value={formData.capacite}
                                onChange={(e) => setFormData({ ...formData, capacite: parseInt(e.target.value) || 0 })}
                                required
                            />
                        </div>
                    </div>
                </form>
            </Modal>

            {/* Modal Confirmation Suppression */}
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Confirmation de suppression"
                footer={(
                    <>
                        <button className="btn" onClick={() => setIsDeleteModalOpen(false)}>Annuler</button>
                        <button className="btn" style={{ backgroundColor: 'var(--danger)', color: 'white' }} onClick={handleDelete}>
                            Supprimer
                        </button>
                    </>
                )}
            >
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Trash2 size={48} color="var(--danger)" style={{ marginBottom: '20px', opacity: 0.5 }} />
                    <p style={{ fontSize: '1.1rem', marginBottom: '10px' }}>
                        Êtes-vous sûr de vouloir supprimer la salle <strong>N° {selectedSalle?.numero}</strong> ?
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Cette action est irréversible.
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default SallePage;
