import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MainLayout from './components/layout/MainLayout';
import BatimentPage from './pages/infrastructure/BatimentPage';
import SallePage from './pages/infrastructure/SallePage';
import CyclePage from './pages/parametres/CyclePage';
import NiveauPage from './pages/parametres/NiveauPage';
import FilierePage from './pages/parametres/FilierePage';
import FormationPage from './pages/parametres/FormationPage';
import ClassePage from './pages/parametres/ClassePage';
import UEPage from './pages/parametres/UEPage';
import ECPage from './pages/parametres/ECPage';
import SemestrePage from './pages/parametres/SemestrePage';
import GroupePage from './pages/parametres/GroupePage';
import EtudiantPage from './pages/parametres/EtudiantPage';
import EnseignantPage from './pages/enseignants/EnseignantPage';
import PERPage from './pages/enseignants/PERPage';
import VacatairePage from './pages/enseignants/VacatairePage';
import MaquettePage from './pages/pedagogie/MaquettePage';
import VoeuPage from './pages/pedagogie/VoeuPage';
import RepartitionPage from './pages/pedagogie/RepartitionPage';
import EnseignementPage from './pages/pedagogie/EnseignementPage';

import SeancePage from './pages/planification/SeancePage';
import DeroulementPage from './pages/planification/DeroulementPage';
import EmploiDuTempsPage from './pages/planification/EmploiDuTempsPage';
import EnseignantEmploiPage from './pages/planification/EnseignantEmploiPage';
import EtudiantEmploiPage from './pages/planification/EtudiantEmploiPage';
import NotificationPage from './pages/NotificationPage';
import GestionUtilisateursPage from './pages/admin/GestionUtilisateursPage';
import AuthService from './services/AuthService';

// Composant pour protéger les routes
const PrivateRoute = ({ children }) => {
  return AuthService.isAuthenticated() ? (
    <MainLayout>{children}</MainLayout>
  ) : (
    <Navigate to="/login" />
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          }
        />
        {/* Placeholder routes for future sections */}
        <Route path="/infrastructure" element={<Navigate to="/infrastructure/batiments" />} />
        <Route path="/infrastructure/batiments" element={<PrivateRoute><BatimentPage /></PrivateRoute>} />
        <Route path="/infrastructure/salles" element={<PrivateRoute><SallePage /></PrivateRoute>} />
        <Route path="/parametres" element={<Navigate to="/parametres/cycles" />} />
        <Route path="/parametres/cycles" element={<PrivateRoute><CyclePage /></PrivateRoute>} />
        <Route path="/parametres/niveaux" element={<PrivateRoute><NiveauPage /></PrivateRoute>} />
        <Route path="/parametres/filieres" element={<PrivateRoute><FilierePage /></PrivateRoute>} />
        <Route path="/parametres/formations" element={<PrivateRoute><FormationPage /></PrivateRoute>} />
        <Route path="/parametres/classes" element={<PrivateRoute><ClassePage /></PrivateRoute>} />
        <Route path="/parametres/ues" element={<PrivateRoute><UEPage /></PrivateRoute>} />
        <Route path="/parametres/ecs" element={<PrivateRoute><ECPage /></PrivateRoute>} />
        <Route path="/parametres/semestres" element={<PrivateRoute><SemestrePage /></PrivateRoute>} />
        <Route path="/parametres/groupes" element={<PrivateRoute><GroupePage /></PrivateRoute>} />
        <Route path="/parametres/etudiants" element={<PrivateRoute><EtudiantPage /></PrivateRoute>} />
        <Route path="/enseignants" element={<PrivateRoute><EnseignantPage /></PrivateRoute>} />
        <Route path="/enseignants/per" element={<PrivateRoute><PERPage /></PrivateRoute>} />
        <Route path="/enseignants/vacataires" element={<PrivateRoute><VacatairePage /></PrivateRoute>} />
        <Route path="/pedagogie" element={<Navigate to="/pedagogie/maquettes" />} />
        <Route path="/pedagogie/maquettes" element={<PrivateRoute><MaquettePage /></PrivateRoute>} />
        <Route path="/pedagogie/voeux" element={<PrivateRoute><VoeuPage /></PrivateRoute>} />
        <Route path="/pedagogie/repartitions" element={<PrivateRoute><RepartitionPage /></PrivateRoute>} />
        <Route path="/pedagogie/enseignements" element={<PrivateRoute><EnseignementPage /></PrivateRoute>} />

        <Route path="/planification" element={<Navigate to="/planification/emplois" />} />
        <Route path="/planification/emplois" element={<PrivateRoute><EmploiDuTempsPage /></PrivateRoute>} />
        <Route path="/planification/seances" element={<PrivateRoute><SeancePage /></PrivateRoute>} />
        <Route path="/planification/deroulements" element={<PrivateRoute><DeroulementPage /></PrivateRoute>} />
        <Route path="/planification/enseignant" element={<PrivateRoute><EnseignantEmploiPage /></PrivateRoute>} />
        <Route path="/planification/etudiant" element={<PrivateRoute><EtudiantEmploiPage /></PrivateRoute>} />

        {/* Administration */}
        <Route path="/admin/users" element={<PrivateRoute><GestionUtilisateursPage /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><NotificationPage /></PrivateRoute>} />

        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;
