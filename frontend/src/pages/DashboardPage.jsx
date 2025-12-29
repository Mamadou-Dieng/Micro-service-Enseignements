import React from 'react';
import AuthService from '../services/AuthService';
import StudentDashboard from './dashboards/StudentDashboard';
import TeacherDashboard from './dashboards/TeacherDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

const DashboardPage = () => {
    const user = AuthService.getCurrentUser();
    const role = user?.role;

    // Route vers le dashboard approprié selon le rôle
    if (role === 'ETUDIANT') {
        return <StudentDashboard />;
    }

    if (role === 'ENSEIGNANT') {
        return <TeacherDashboard />;
    }

    if (role === 'ADMIN' || role === 'CHEF_DEPARTEMENT') {
        return <AdminDashboard />;
    }

    // Fallback si le rôle n'est pas reconnu
    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', flexDirection: 'column', gap: '20px' }}>
            <div style={{ fontSize: '3rem' }}>🚫</div>
            <h2>Accès non autorisé</h2>
            <p style={{ color: 'var(--text-muted)' }}>Votre rôle n'est pas reconnu par le système.</p>
        </div>
    );
};

export default DashboardPage;
