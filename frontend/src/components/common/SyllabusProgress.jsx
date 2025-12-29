import React from 'react';

const SyllabusProgress = ({ progress, label, color = 'var(--uasz-green)', showLabel = true }) => {
    // Ensure progress is between 0 and 100
    const normalizedProgress = Math.min(Math.max(progress || 0, 0), 100);

    return (
        <div style={{ width: '100%', marginBottom: '15px' }}>
            {showLabel && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-muted)' }}>{label || 'Progression du Syllabus'}</span>
                    <span style={{ fontSize: '1rem', fontWeight: '800', color: color }}>{normalizedProgress}%</span>
                </div>
            )}
            <div style={{
                height: '10px',
                width: '100%',
                backgroundColor: 'rgba(0,0,0,0.05)',
                borderRadius: '5px',
                overflow: 'hidden',
                position: 'relative',
                boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.1)'
            }}>
                <div
                    style={{
                        height: '100%',
                        width: `${normalizedProgress}%`,
                        backgroundColor: color,
                        borderRadius: '5px',
                        transition: 'width 1s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        boxShadow: `0 0 10px ${color}44`,
                        position: 'relative'
                    }}
                >
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        bottom: 0,
                        left: 0,
                        background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                        animation: 'shimmer 2s infinite'
                    }}></div>
                </div>
            </div>
            {normalizedProgress > 90 && normalizedProgress < 100 && (
                <div style={{ fontSize: '0.75rem', color: 'var(--uasz-green)', marginTop: '5px', fontStyle: 'italic' }}>
                    Syllabus presque terminé !
                </div>
            )}
        </div>
    );
};

export default SyllabusProgress;
