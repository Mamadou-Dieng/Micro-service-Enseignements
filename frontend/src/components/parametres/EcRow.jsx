import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

/**
 * Composant pour afficher un EC avec des lignes séparées pour CM, TD, TP
 * Suit la logique du monolithique : une ligne par type si heures > 0
 */
const EcRow = ({ ec, onEdit, onDelete }) => {
    // Construire la liste des types à afficher
    const types = [];
    if (ec.vhcm > 0) {
        types.push({
            type: 'CM',
            vh: ec.vhcm,
            bgColor: '#dbeafe',
            textColor: '#1e40af',
            label: 'Cours Magistral'
        });
    }
    if (ec.vhtd > 0) {
        types.push({
            type: 'TD',
            vh: ec.vhtd,
            bgColor: '#cffafe',
            textColor: '#0e7490',
            label: 'Travaux Dirigés'
        });
    }
    if (ec.vhtp > 0) {
        types.push({
            type: 'TP',
            vh: ec.vhtp,
            bgColor: '#fed7aa',
            textColor: '#c2410c',
            label: 'Travaux Pratiques'
        });
    }

    // Si aucun type n'a d'heures, afficher une ligne avec "Aucun volume horaire"
    if (types.length === 0) {
        return (
            <tr style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '1rem' }}>
                    <code style={{ color: 'var(--uasz-green)', fontWeight: '700' }}>{ec.code}</code>
                </td>
                <td style={{ padding: '1rem', fontWeight: '600' }}>{ec.libelle}</td>
                <td style={{ padding: '1rem', fontSize: '0.85rem' }}>{ec.ue?.libelle}</td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>
                        {ec.ects}
                    </span>
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                        Aucun volume horaire
                    </span>
                </td>
                <td style={{ padding: '1rem' }}></td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button
                            className="btn"
                            style={{ padding: '6px', color: 'var(--info)' }}
                            onClick={() => onEdit(ec)}
                            title="Modifier"
                        >
                            <Edit2 size={16} />
                        </button>
                        <button
                            className="btn"
                            style={{ padding: '6px', color: 'var(--danger)' }}
                            onClick={() => onDelete(ec.id)}
                            title="Supprimer"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </td>
            </tr>
        );
    }

    // Afficher une ligne par type
    return types.map((t, idx) => (
        <tr
            key={`${ec.id}-${t.type}`}
            style={{
                borderBottom: idx === types.length - 1 ? '1px solid var(--border-light)' : '1px solid #f1f5f9'
            }}
        >
            {/* Code EC - affiché seulement sur la première ligne avec rowSpan */}
            {idx === 0 && (
                <td
                    rowSpan={types.length}
                    style={{
                        padding: '1rem',
                        verticalAlign: 'middle',
                        borderRight: '2px solid #e2e8f0'
                    }}
                >
                    <code style={{ color: 'var(--uasz-green)', fontWeight: '700' }}>
                        {ec.code}
                    </code>
                </td>
            )}

            {/* Libellé EC - affiché seulement sur la première ligne avec rowSpan */}
            {idx === 0 && (
                <td
                    rowSpan={types.length}
                    style={{
                        padding: '1rem',
                        fontWeight: '600',
                        verticalAlign: 'middle',
                        borderRight: '2px solid #e2e8f0'
                    }}
                >
                    {ec.libelle}
                </td>
            )}

            {/* UE - affiché seulement sur la première ligne avec rowSpan */}
            {idx === 0 && (
                <td
                    rowSpan={types.length}
                    style={{
                        padding: '1rem',
                        fontSize: '0.85rem',
                        verticalAlign: 'middle',
                        borderRight: '2px solid #e2e8f0'
                    }}
                >
                    {ec.ue?.libelle}
                </td>
            )}

            {/* Crédits - affiché seulement sur la première ligne avec rowSpan */}
            {idx === 0 && (
                <td
                    rowSpan={types.length}
                    style={{
                        padding: '1rem',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        borderRight: '2px solid #e2e8f0'
                    }}
                >
                    <span style={{
                        backgroundColor: '#fef3c7',
                        color: '#92400e',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontWeight: '700'
                    }}>
                        {ec.ects}
                    </span>
                </td>
            )}

            {/* Type d'enseignement - une ligne par type */}
            <td style={{ padding: '1rem', textAlign: 'center' }}>
                <span
                    style={{
                        backgroundColor: t.bgColor,
                        color: t.textColor,
                        padding: '4px 12px',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        display: 'inline-block',
                        minWidth: '60px'
                    }}
                    title={t.label}
                >
                    {t.type}
                </span>
            </td>

            {/* Volume horaire - une ligne par type */}
            <td style={{ padding: '1rem', textAlign: 'center' }}>
                <span style={{
                    fontWeight: '700',
                    fontSize: '0.95rem',
                    color: '#334155'
                }}>
                    {t.vh}h
                </span>
            </td>

            {/* Actions - affichées seulement sur la première ligne avec rowSpan */}
            {idx === 0 && (
                <td
                    rowSpan={types.length}
                    style={{
                        padding: '1rem',
                        textAlign: 'right',
                        verticalAlign: 'middle'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button
                            className="btn"
                            style={{ padding: '6px', color: 'var(--info)' }}
                            onClick={() => onEdit(ec)}
                            title="Modifier"
                        >
                            <Edit2 size={16} />
                        </button>
                        <button
                            className="btn"
                            style={{ padding: '6px', color: 'var(--danger)' }}
                            onClick={() => onDelete(ec.id)}
                            title="Supprimer"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </td>
            )}
        </tr>
    ));
};

export default EcRow;
