import React, { useState, useEffect } from 'react';
import { Building2, Plus, Edit, Trash2, Search, DoorOpen, Info, MapPin } from 'lucide-react';
import InfrastructureService from '../../services/InfrastructureService';
import Modal from '../../components/common/Modal';

const BatimentPage = () => {
    const [batiments, setBatiments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedBatiment, setSelectedBatiment] = useState(null);
    const [formData, setFormData] = useState({ nom: '', adresse: '', nombreSalle: 0 });

    useEffect(() => {
        loadBatiments();
    }, []);

    const loadBatiments = async () => {
        try {
            setLoading(true);
            const response = await InfrastructureService.getAllBatiments();
            setBatiments(response.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement des bâtiments', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (batiment = null) => {
        if (batiment) {
            setSelectedBatiment(batiment);
            setFormData({ nom: batiment.nom, adresse: batiment.adresse, nombreSalle: batiment.nombreSalle });
        } else {
            setSelectedBatiment(null);
            setFormData({ nom: '', adresse: '', nombreSalle: 0 });
        }
        setIsModalOpen(true);
    };

    const handleOpenDeleteModal = (batiment) => {
        setSelectedBatiment(batiment);
        setIsDeleteModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("Submitting Batiment. Mode:", selectedBatiment ? "Update" : "Create", "Data:", formData);
        try {
            if (selectedBatiment) {
                console.log("Updating Batiment ID:", selectedBatiment.id);
                if (!selectedBatiment.id) throw new Error("ID de bâtiment manquant");
                await InfrastructureService.updateBatiment(selectedBatiment.id, formData);
            } else {
                console.log("Creating new Batiment");
                await InfrastructureService.createBatiment(formData);
            }
            setIsModalOpen(false);
            loadBatiments();
            alert("✅ Enregistrement réussi !");
        } catch (error) {
            console.error('Erreur lors de l\'enregistrement', error);
            alert(`❌ Erreur lors de l'enregistrement : ${error.response?.data?.message || error.message}`);
        }
    };

    const handleDelete = async () => {
        console.log("Attempting delete for Batiment ID:", selectedBatiment?.id);
        if (!selectedBatiment?.id) {
            alert("❌ Erreur: ID de bâtiment manquant");
            return;
        }

        try {
            await InfrastructureService.deleteBatiment(selectedBatiment.id);
            console.log("Delete successful");
            alert("✅ Bâtiment supprimé avec succès !");
            setIsDeleteModalOpen(false);
            loadBatiments();
        } catch (error) {
            console.error('Erreur lors de la suppression', error);
            const message = error.response?.data?.message || error.message || "Erreur inconnue";
            alert(`❌ Erreur lors de la suppression : ${message}`);
        }
    };

    const filteredBatiments = batiments.filter(b =>
        b.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.adresse.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fade-in" style={{ padding: '0 10px' }}>
            <div className="premium-header hvr-premium" style={{
                background: 'var(--grad-infra)',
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
                            <Building2 size={32} color="var(--uasz-accent)" />
                        </div>
                        <h1 style={{ color: 'white', margin: 0, fontSize: '2.2rem', letterSpacing: '-0.5px' }}>Infrastructure</h1>
                    </div>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', maxWidth: '500px' }}>
                        Gérez le patrimoine immobilier et assurez une planification optimale des espaces d'enseignement.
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
                    onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                    onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                >
                    <Plus size={20} style={{ marginRight: '8px' }} />
                    Nouveau Bâtiment
                </button>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '30px',
                marginBottom: '40px'
            }}>
                <div className="card glass-effect" style={{ padding: '24px', border: '1px solid var(--border-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#ecfdf5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <DoorOpen size={20} />
                        </div>
                        <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Capacité Totale</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: '800' }}>
                        {batiments.reduce((acc, b) => acc + (b.nombreSalle || 0), 0)}
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', marginLeft: '10px', fontWeight: '400' }}>Salles</span>
                    </div>
                </div>

                <div className="card glass-effect" style={{ padding: '24px', border: '1px solid var(--border-light)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Building2 size={20} />
                        </div>
                        <span style={{ fontWeight: '600', color: 'var(--text-muted)' }}>Bâtiments actifs</span>
                    </div>
                    <div style={{ fontSize: '2rem', fontWeight: '800' }}>
                        {batiments.length}
                        <span style={{ fontSize: '1rem', color: 'var(--text-muted)', marginLeft: '10px', fontWeight: '400' }}>Unités</span>
                    </div>
                </div>
            </div>

            <div className="card glass-card hvr-premium" style={{ padding: '30px', border: 'none', marginBottom: '40px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '20px' }}>
                    <h3 style={{ margin: 0, color: 'var(--uasz-green-dark)', fontWeight: '800' }}>Liste des Bâtiments</h3>
                    <div className="modern-search-wrapper" style={{ flex: '0 1 400px', width: '100%', minWidth: '200px' }}>
                        <Search size={22} className="modern-search-icon" />
                        <input
                            type="text"
                            className="modern-search-bar"
                            placeholder="Rechercher un bâtiment ou une adresse..."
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
                                <th style={{ padding: '10px 20px' }}>Identifiant</th>
                                <th style={{ padding: '10px' }}>Désignation</th>
                                <th style={{ padding: '10px' }}>Localisation</th>
                                <th style={{ padding: '10px' }} className="text-center">Salles</th>
                                <th style={{ padding: '10px 20px' }} className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px' }}><div className="loader"></div></td></tr>
                            ) : filteredBatiments.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>
                                    <Info size={48} style={{ opacity: 0.2, marginBottom: '15px' }} />
                                    <p>Aucune donnée disponible</p>
                                </td></tr>
                            ) : filteredBatiments.map((batiment) => (
                                <tr key={batiment.id} className="hvr-grow" style={{
                                    backgroundColor: 'white',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                                    borderRadius: '12px',
                                    transition: 'var(--transition)'
                                }}>
                                    <td style={{ padding: '20px', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px', fontWeight: '700', color: 'var(--text-muted)' }}>
                                        #{String(batiment.id).padStart(3, '0')}
                                    </td>
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--uasz-green)' }}></div>
                                            <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>{batiment.nom}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px', color: 'var(--text-muted)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <MapPin size={14} />
                                            {batiment.adresse}
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px' }} className="text-center">
                                        <span style={{
                                            padding: '6px 14px',
                                            borderRadius: '10px',
                                            fontSize: '0.8rem',
                                            backgroundColor: '#f1f5f9',
                                            color: '#475569',
                                            fontWeight: '800'
                                        }}>
                                            {batiment.nombreSalle}
                                        </span>
                                    </td>
                                    <td style={{ padding: '20px', borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                                            <button
                                                className="btn"
                                                style={{ width: '38px', height: '38px', padding: 0, backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', borderRadius: '10px' }}
                                                onClick={() => handleOpenModal(batiment)}
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                className="btn"
                                                style={{ width: '38px', height: '38px', padding: 0, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '10px' }}
                                                onClick={() => handleOpenDeleteModal(batiment)}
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
                title={selectedBatiment ? 'Modifier le Bâtiment' : 'Ajouter un Bâtiment'}
                footer={(
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', width: '100%' }}>
                        <button className="btn" style={{ backgroundColor: '#f1f5f9', color: '#475569' }} onClick={() => setIsModalOpen(false)}>Annuler</button>
                        <button className="btn btn-primary" onClick={handleSubmit}>Enregistrer les modifications</button>
                    </div>
                )}
            >
                <form onSubmit={handleSubmit} style={{ padding: '10px' }}>
                    <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '15px', marginBottom: '20px' }}>
                        <h4 style={{ marginBottom: '15px', fontSize: '1rem', color: 'var(--uasz-green)' }}>Informations Générales</h4>
                        <div className="form-group">
                            <label className="modern-label">Nom du Bâtiment</label>
                            <input
                                type="text"
                                className="modern-input"
                                placeholder="Ex: Bloc Pédagogique 1"
                                value={formData.nom}
                                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="modern-label">Adresse / Localisation</label>
                            <input
                                type="text"
                                className="modern-input"
                                placeholder="Ex: Campus Nord"
                                value={formData.adresse}
                                onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ backgroundColor: '#f0fdf4', padding: '20px', borderRadius: '15px', border: '1px dashed #bbf7d0' }}>
                        <h4 style={{ marginBottom: '10px', fontSize: '1rem', color: '#166534' }}>Configuration Automatique</h4>
                        <p style={{ fontSize: '0.8rem', color: '#15803d', marginBottom: '15px' }}>
                            Spécifiez le nombre de salles. Elles seront générées automatiquement avec un préfixe basé sur le nom du bâtiment.
                        </p>
                        <div className="form-group">
                            <label className="modern-label">Nombre de Salles Prévues</label>
                            <input
                                type="number"
                                className="modern-input"
                                style={{ borderColor: '#86efac' }}
                                value={formData.nombreSalle}
                                onChange={(e) => setFormData({ ...formData, nombreSalle: parseInt(e.target.value) || 0 })}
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
                            Supprimer définitivement
                        </button>
                    </>
                )}
            >
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                    <Trash2 size={48} color="var(--danger)" style={{ marginBottom: '20px', opacity: 0.5 }} />
                    <p style={{ fontSize: '1.1rem', marginBottom: '10px' }}>
                        Êtes-vous sûr de vouloir supprimer le bâtiment <strong>{selectedBatiment?.nom}</strong> ?
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Cette action supprimera également toutes les salles associées à ce bâtiment.
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default BatimentPage;
