import React, { useState, useEffect } from 'react';
import EnseignantService from '../../services/EnseignantService';
import PedagogiqueService from '../../services/PedagogiqueService';
import ParametresService from '../../services/ParametresService';
import AuthService from '../../services/AuthService';
import { Search, BookOpen, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const RepartitionPage = () => {
    const [repartitions, setRepartitions] = useState([]);
    const [enseignements, setEnseignements] = useState([]);
    const [ecs, setEcs] = useState([]);
    const [enseignants, setEnseignants] = useState([]);
    const [classes, setClasses] = useState([]);
    const [groupes, setGroupes] = useState([]);
    const [voeux, setVoeux] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [savingId, setSavingId] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const currentUser = AuthService.getCurrentUser();
        setUser(currentUser);
        fetchAllData(currentUser);
    }, []);

    const fetchAllData = async (currentUser) => {
        try {
            setLoading(true);
            const promises = [
                PedagogiqueService.getAllRepartitions(),
                PedagogiqueService.getAllEnseignements(),
                ParametresService.getAllECs(),
                EnseignantService.getAllEnseignants(),
                ParametresService.getAllClasses(),
                ParametresService.getAllGroupes(),
            ];

            // Si Enseignant, charger aussi ses vœux
            if (currentUser?.role === 'ENSEIGNANT' || currentUser?.role === 'ADMIN') {
                promises.push(PedagogiqueService.getAllVoeux());
            }

            const results = await Promise.all(promises);

            setRepartitions(results[0].data || []);
            setEnseignements(results[1].data || []);
            setEcs(results[2].data || []);
            setEnseignants(results[3].data || []);
            setClasses(results[4].data || []);
            setGroupes(results[5].data || []);
            // Si la promesse des vœux a été ajoutée (index 6), on la récupère
            if (results[6]) setVoeux(results[6].data || []);

        } catch (err) {
            console.error("Erreur lors du chargement des données:", err);
            setError("Erreur chargement: " + (err.message || String(err)));
        } finally {
            setLoading(false);
        }
    };

    const handleAssignTeacher = async (enseignementId, type, enseignantId) => {
        const slotKey = `${enseignementId}-${type}`;
        setSavingId(slotKey);
        try {
            const existingRep = repartitions.find(r =>
                String(r.enseignementId) === String(enseignementId) &&
                String(r.type) === String(type)
            );

            if (!enseignantId) {
                if (existingRep) {
                    await PedagogiqueService.deleteRepartition(existingRep.id);
                }
            } else {
                const payload = {
                    enseignementId: parseInt(enseignementId),
                    enseignantId: parseInt(enseignantId),
                    type: type
                };

                if (existingRep) {
                    await PedagogiqueService.updateRepartition(existingRep.id, payload);
                } else {
                    await PedagogiqueService.createRepartition(payload);
                }
            }
            // Refresh
            const newRepRes = await PedagogiqueService.getAllRepartitions();
            setRepartitions(newRepRes.data || []);
        } catch (err) {
            console.error("Erreur d'affectation:", err);
            alert("Erreur lors de l'affectation.");
        } finally {
            setSavingId(null);
        }
    };

    const handleTeacherSelfChoice = async (enseignementId, type, action, ecId) => {
        const slotKey = `${enseignementId}-${type}`;
        setSavingId(slotKey);
        try {
            if (action === 'submit') {
                if (!user?.id) return;
                await PedagogiqueService.submitVoeu(user.id, ecId, type);
            } else if (action === 'delete') {
                const voeu = voeux.find(v =>
                    String(v.ecId) === String(ecId) &&
                    v.type === type &&
                    String(v.enseignantId) === String(user?.id)
                );
                if (voeu) await PedagogiqueService.deleteVoeu(voeu.id);
            }
            // Refresh Voeux
            const voeuRes = await PedagogiqueService.getAllVoeux();
            setVoeux(voeuRes.data || []);
        } catch (err) {
            console.error("Erreur choix enseignant:", err);
            alert("Erreur: " + (err.response?.data?.message || err.message));
        } finally {
            setSavingId(null);
        }
    };

    const isTeacher = user?.role === 'ENSEIGNANT';
    const teachingSlots = [];
    ecs.forEach(ec => {
        const ecEns = enseignements.filter(ens => String(ens.ecId) === String(ec.id));
        if (ecEns.length === 0) return;

        const classIds = [...new Set(ecEns.map(e => e.classeId))];
        classIds.forEach(classeId => {
            const classEns = ecEns.filter(e => e.classeId === classeId);
            const classe = classes.find(c => String(c.id) === String(classeId));

            const addSlot = (ens, type, vh) => {
                const rep = repartitions.find(r => String(r.enseignementId) === String(ens.id) && r.type === type);
                teachingSlots.push({
                    key: `${ens.id}-${type}`,
                    enseignementId: ens.id,
                    ecId: ec.id,
                    ec, classe, groupe: ens.groupeId ? groupes.find(g => String(g.id) === String(ens.groupeId)) : null,
                    type, vh, repartition: rep
                });
            };

            if (ec.vhcm > 0) {
                const cmEns = classEns.find(e => !e.groupeId);
                if (cmEns) addSlot(cmEns, 'CM', ec.vhcm);
            }
            if (ec.vhtd > 0) {
                const tdGroups = classEns.filter(e => e.groupeId);
                if (tdGroups.length > 0) tdGroups.forEach(g => addSlot(g, 'TD', ec.vhtd));
                else { const cmEns = classEns.find(e => !e.groupeId); if (cmEns) addSlot(cmEns, 'TD', ec.vhtd); }
            }
            if (ec.vhtp > 0) {
                const tpGroups = classEns.filter(e => e.groupeId);
                if (tpGroups.length > 0) tpGroups.forEach(g => addSlot(g, 'TP', ec.vhtp));
                else { const cmEns = classEns.find(e => !e.groupeId); if (cmEns) addSlot(cmEns, 'TP', ec.vhtp); }
            }
        });
    });

    const filteredSlots = teachingSlots.filter(slot => {
        const search = searchTerm.toLowerCase();
        return (
            (slot.ec.libelle || '').toLowerCase().includes(search) ||
            (slot.ec.code || '').toLowerCase().includes(search) ||
            (slot.classe?.nom || '').toLowerCase().includes(search) ||
            (slot.groupe?.nom || '').toLowerCase().includes(search)
        );
    });

    const stats = {
        totalSlots: teachingSlots.length,
        assignedSlots: teachingSlots.filter(s => s.repartition).length,
        totalHours: teachingSlots.reduce((acc, s) => acc + s.vh, 0),
        assignedHours: teachingSlots.filter(s => s.repartition).reduce((acc, s) => acc + s.vh, 0)
    };
    const completionRate = stats.totalSlots > 0 ? Math.round((stats.assignedSlots / stats.totalSlots) * 100) : 0;

    if (error) {
        return (
            <div className="p-5 text-center text-red-600">
                <h2>Une erreur est survenue</h2>
                <p>{error}</p>
                <button className="btn btn-primary mt-3" onClick={() => window.location.reload()}>Réessayer</button>
            </div>
        );
    }

    return (
        <div className="fade-in" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <div className="card" style={{ background: 'var(--grad-primary)', color: 'white', padding: '2.5rem', marginBottom: '2rem', borderRadius: '24px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'relative', zIndex: 2 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>Répartition des Enseignements</h1>
                            <p style={{ opacity: 0.9 }}>{isTeacher ? "Consultez vos affectations et positionnez-vous sur les cours." : "Gérez les affectations des enseignants."}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '3rem', fontWeight: '800', lineHeight: 1 }}>{completionRate}%</div>
                            <div style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>Affectations</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card shadow-sm" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
                <div style={{ position: 'relative', maxWidth: '450px' }}>
                    <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
                    <input type="text" placeholder="Rechercher..." className="modern-input" style={{ paddingLeft: '48px' }} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
            </div>

            <div className="card shadow-lg" style={{ padding: '0', borderRadius: '24px', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '2px solid var(--border-light)' }}>
                            <th style={{ padding: '1.5rem' }}>Élément (EC)</th>
                            <th style={{ padding: '1.5rem' }}>Classe</th>
                            <th style={{ padding: '1.5rem', textAlign: 'center' }}>Type</th>
                            <th style={{ padding: '1.5rem', textAlign: 'center' }}>Vol.</th>
                            <th style={{ padding: '1.5rem' }}>Enseignant Responsable</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? <tr><td colSpan="5" className="text-center p-5">Chargement...</td></tr> :
                            filteredSlots.length === 0 ? <tr><td colSpan="5" className="text-center p-5">Aucun créneau.</td></tr> :
                                filteredSlots.map(slot => {
                                    const assignedTeacher = slot.repartition ? enseignants.find(e => String(e.id) === String(slot.repartition.enseignantId)) : null;
                                    const myVoeu = voeux.find(v =>
                                        String(v.ecId) === String(slot.ecId) &&
                                        v.type === slot.type &&
                                        String(v.enseignantId) === String(user?.id)
                                    );
                                    const isLocked = slot.repartition != null;

                                    return (
                                        <tr key={slot.key} style={{ borderBottom: '1px solid var(--border-light)', backgroundColor: slot.repartition ? 'rgba(16, 185, 129, 0.04)' : 'transparent' }}>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                <div style={{ fontWeight: '700', color: 'var(--uasz-green-dark)' }}>{slot.ec.code}</div>
                                                <div style={{ fontSize: '0.9rem' }}>{slot.ec.libelle}</div>
                                            </td>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                {slot.classe?.nom}
                                                {slot.groupe && <span className="badge ml-2">{slot.groupe.nom}</span>}
                                            </td>
                                            <td style={{ textAlign: 'center' }}><span className={`badge badge-${slot.type}`}>{slot.type}</span></td>
                                            <td style={{ textAlign: 'center' }}><b>{slot.vh}h</b></td>
                                            <td style={{ padding: '1.25rem 1.5rem' }}>
                                                {isTeacher ? (
                                                    isLocked ? (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontWeight: '600' }}>
                                                            <CheckCircle size={18} />
                                                            {assignedTeacher ? `${assignedTeacher.prenom} ${assignedTeacher.nom}` : 'Enseignant affecté'}
                                                        </div>
                                                    ) : (
                                                        <select
                                                            className="modern-select"
                                                            style={{ width: '100%', borderColor: myVoeu ? 'var(--uasz-accent)' : 'var(--border-light)' }}
                                                            value={myVoeu ? user.id : ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                handleTeacherSelfChoice(slot.enseignementId, slot.type, val ? 'submit' : 'delete', slot.ecId);
                                                            }}
                                                            disabled={savingId === slot.key}
                                                        >
                                                            <option value="">-- Non positionné --</option>
                                                            <option value={user?.id || ''}>Moi ({user?.username || 'Moi'})</option>
                                                        </select>
                                                    )
                                                ) : (
                                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                                        <select
                                                            className="modern-select"
                                                            value={slot.repartition?.enseignantId || ''}
                                                            onChange={(e) => handleAssignTeacher(slot.enseignementId, slot.type, e.target.value)}
                                                            disabled={savingId === slot.key}
                                                        >
                                                            <option value="">-- Sélectionner --</option>
                                                            {enseignants.map(ens => (
                                                                <option key={ens.id} value={ens.id}>{ens.prenom} {ens.nom}</option>
                                                            ))}
                                                        </select>
                                                        {savingId === slot.key && <div className="spinner-small"></div>}
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                    </tbody>
                </table>
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                .spinner-small { width: 16px; height: 16px; border: 2px solid #ccc; border-top-color: var(--uasz-green); border-radius: 50%; animation: spin 1s linear infinite; }
                .badge { padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 700; }
                .badge-CM { background: #eff6ff; color: #1e40af; }
                .badge-TD { background: #fff7ed; color: #9a3412; }
                .badge-TP { background: #f0fdf4; color: #166534; }
                .ml-2 { margin-left: 0.5rem; }
                `
            }} />
        </div>
    );
};

export default RepartitionPage;
