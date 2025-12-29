# ARCHITECTURE MICROSERVICES UASZ - DOCUMENTATION COMPLÈTE

## ✅ Services Implémentés (Infrastructure)

### 1. Config Server (Port 8888)
- ✅ Configuration centralisée
- ✅ Profile native pour fichiers locaux
- ✅ Dockerfile créé

### 2. Discovery Service - Eureka (Port 8761)
- ✅ Service registry
- ✅ Dashboard Eureka disponible
- ✅ Dockerfile créé

### 3. Gateway Service (Port 8080)
- ✅ API Gateway avec routage vers tous les services
- ✅ Filtre JWT pour authentification
- ✅ CORS configuré
- ✅ Routes configurées pour 7 services métier
- ✅ Dockerfile créé

### 4. Auth Service (Port 8081)
- ✅ Entité Utilisateur avec 3 rôles (ADMIN, ENSEIGNANT, ETUDIANT)
- ✅ JWT generation (24h) + Refresh token (7 jours)
- ✅ BCrypt password hashing
- ✅ Spring Security configuré
- ✅ Endpoints: /login, /register, /profile
- ✅ Swagger documentation
- ✅ Dockerfile créé

## 📦 Services Métier à Compléter

### SERVICE-PARAMETRES (Port 8082)
**Base de données**: parametres_db (Port 3308)

**Entités** (8):
1. **Cycle**
   - id: Long
   - type: Enum (Cycles)
   
2. **Niveau**
   - id: Long
   - nom: String
   - cycle: ManyToOne → Cycle

3. **Filiere**
   - id: Long
   - nom: String
   - code: String

4. **Semestre**
   - id: Long
   - numero: Integer
   - ues: OneToMany → Ue

5. **Formation**
   - id: Long
   - code: String
   - description: String
   - dateCreation: Instant
   - filiere: ManyToOne → Filiere
   - niveau: ManyToOne → Niveau

6. **Classe**
   - id: Long
   - libelle: String
   - effectif: Integer
   - formation: ManyToOne → Formation

7. **Ue** (Unité d'Enseignement)
   - id: Long
   - code: String
   - libelle: String
   - description: String
   - semestre: ManyToOne → Semestre
   - ecList: OneToMany → Ec

8. **Ec** (Élément Constitutif)
   - id: Long
   - code: String
   - libelle: String
   - description: String
   - vhcm: Double (Volume Horaire CM)
   - vhtd: Double (Volume Horaire TD)
   - vhtp: Double (Volume Horaire TP)
   - ects: Double (Crédits)
   - coefficient: Double
   - ue: ManyToOne → Ue

**Endpoints REST**:
- GET /api/parametres/cycles
- GET /api/parametres/niveaux
- GET /api/parametres/filieres
- GET /api/parametres/semestres
- GET /api/parametres/formations
- GET /api/parametres/classes
- GET /api/parametres/ues
- GET /api/parametres/ecs
- POST, PUT, DELETE pour chaque ressource (ADMIN uniquement)

---

### SERVICE-ENSEIGNANTS (Port 8083)
**Base de données**: enseignants_db (Port 3309)

**Entités** (1):
1. **Enseignant**
   - id: Long
   - matricule: String
   - nom: String
   - prenom: String
   - email: String
   - telephone: String
   - grade: String
   - specialite: String
   - type: Enum (PER, VACATAIRE)
   - utilisateurId: Long (référence vers auth-service)

**Feign Clients**:
- AuthServiceClient → Valider utilisateurId

**Endpoints REST**:
- GET /api/enseignants
- GET /api/enseignants/{id}
- GET /api/enseignants/by-user/{userId}
- GET /api/enseignants/per
- GET /api/enseignants/vacataires
- POST, PUT, DELETE (ADMIN uniquement)

---

### SERVICE-INFRASTRUCTURE (Port 8084)
**Base de données**: infrastructure_db (Port 3310)

**Entités** (2):
1. **Batiment**
   - id: Long
   - nom: String
   - code: String
   - adresse: String

2. **Salle**
   - id: Long
   - nom: String
   - numero: String
   - capacite: Integer
   - type: String
   - batiment: ManyToOne → Batiment

**Endpoints REST**:
- GET /api/infrastructure/batiments
- GET /api/infrastructure/batiments/{id}/salles
- GET /api/infrastructure/salles
- GET /api/infrastructure/salles/disponibles?date={date}&heure={heure}
- POST, PUT, DELETE (ADMIN uniquement)

---

### SERVICE-GESTION-PEDAGOGIQUE (Port 8085)
**Base de données**: pedagogique_db (Port 3311)

**Entités** (5):
1. **Maquette**
   - id: Long
   - classeId: Long (référence service-parametres)
   - ueId: Long (référence service-parametres)
   - ecId: Long (référence service-parametres)
   - semestreId: Long (référence service-parametres)

2. **ChoixEnseignement**
   - id: Long
   - enseignantId: Long (référence service-enseignants)
   - ecId: Long (référence service-parametres)
   - statut: String
   - dateChoix: LocalDateTime

3. **ChoixUe**
   - id: Long
   - enseignantId: Long
   - ueId: Long
   - statut: String

4. **Voeu**
   - id: Long
   - enseignantId: Long
   - ecId: Long
   - priorite: Integer
   - statut: String

5. **Repartition**
   - id: Long
   - enseignantId: Long
   - ecId: Long
   - classeId: Long
   - vhAttribue: Double

**Feign Clients**:
- ParametresServiceClient → Valider classe, ue, ec, semestre
- EnseignantsServiceClient → Valider enseignant

**Endpoints REST**:
- GET /api/pedagogique/maquettes/classe/{classeId}
- POST /api/pedagogique/choix (ENSEIGNANT)
- GET /api/pedagogique/choix/enseignant/{enseignantId}
- POST /api/pedagogique/repartitions (ADMIN)
- GET /api/pedagogique/repartitions/enseignant/{id}

---

### SERVICE-PLANIFICATION-SUIVI (Port 8086)
**Base de données**: planning_db (Port 3312)

**Entités** (5):
1. **Groupe**
   - id: Long
   - nom: String
   - classeId: Long
   - effectif: Integer

2. **Enseignement**
   - id: Long
   - ecId: Long
   - classeId: Long
   - enseignantId: Long
   - semestreId: Long

3. **Emploi**
   - id: Long
   - jour: String
   - heureDebut: LocalTime
   - heureFin: LocalTime
   - salleId: Long
   - enseignementId: Long
   - groupeId: Long

4. **Seance**
   - id: Long
   - date: LocalDate
   - heureDebut: LocalTime
   - heureFin: LocalTime
   - type: String
   - emploiId: Long
   - statut: String

5. **Deroulement**
   - id: Long
   - seanceId: Long
   - enseignantId: Long
   - heuresEffectuees: Double
   - contenu: String
   - dateRemplissage: LocalDateTime

**Feign Clients**:
- ParametresServiceClient → Récupérer VH des EC, infos classes
- EnseignantsServiceClient → Valider enseignant
- InfrastructureServiceClient → Valider salle, vérifier disponibilité

**Calcul Progression**:
```java
// Récupérer VH total de l'EC
Ec ec = parametresClient.getEc(ecId);
double vhTotal = ec.getVolumeHoraireTotal();

// Somme des heures effectuées
double heuresEffectuees = deroulementRepository.sumHeuresByEc(ecId);

// Taux de progression
double tauxProgression = (heuresEffectuees / vhTotal) * 100;
```

**Endpoints REST**:
- GET /api/planning/emploi/classe/{classeId}
- GET /api/planning/emploi/enseignant/{enseignantId}
- GET /api/planning/emploi/etudiant/{classeId}
- POST /api/planning/seances (ADMIN)
- POST /api/planning/deroulement (ENSEIGNANT)
- GET /api/planning/progression/ec/{ecId}

---

### SERVICE-NOTIFICATIONS (Port 8087)
**Base de données**: notifications_db (Port 3313)

**Entités** (1):
1. **Notification**
   - id: Long
   - destinataireId: Long
   - titre: String
   - message: String
   - type: String
   - lu: Boolean
   - dateCreation: LocalDateTime

**Feign Clients**:
- AuthServiceClient → Récupérer emails des utilisateurs

**Endpoints REST**:
- GET /api/notifications/user/{userId}
- POST /api/notifications/send
- PUT /api/notifications/{id}/read
- POST /api/notifications/email

---

## 🐳 Docker Compose

Le fichier `docker-compose.yml` est déjà créé avec:
- 7 bases de données MySQL (une par service métier)
- 10 microservices backend
- 1 frontend React
- Réseau `uasz-network` pour communication inter-services

**Commandes**:
```bash
# Démarrer tous les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Arrêter tous les services
docker-compose down
```

---

## 🔐 Sécurité RBAC

### ADMIN
- Full CRUD sur tous les services
- Création formations, classes, UE, EC
- Attribution des enseignements (repartitions)
- Création emplois du temps
- Gestion bâtiments/salles

### ENSEIGNANT
- GET sur maquettes et référentiels
- POST choix d'enseignements
- GET/POST déroulement (cahier de texte)
- GET emploi du temps personnel
- GET progression de ses EC

### ETUDIANT
- GET emploi du temps de sa classe
- GET progression des cours
- GET notifications

---

## 📱 Frontend React

**Structure**:
```
frontend-react/
├── src/
│   ├── components/
│   │   ├── common/
│   │   ├── admin/
│   │   ├── enseignant/
│   │   └── etudiant/
│   ├── pages/
│   ├── services/
│   │   ├── api.ts (Axios + JWT interceptor)
│   │   ├── authService.ts
│   │   ├── parametresService.ts
│   │   └── ...
│   ├── store/ (Redux Toolkit)
│   └── utils/
├── package.json
└── Dockerfile
```

**Technologies**:
- React 18 + TypeScript
- Redux Toolkit (state management)
- React Router v6
- Material-UI (MUI)
- Axios (HTTP client)

---

## 🚀 Ordre de Démarrage

1. **Config Server** (8888)
2. **Discovery Service** (8761) - attendre 30s
3. **Gateway** (8080) - attendre 30s
4. **Services métier** (en parallèle):
   - Auth Service (8081)
   - Service-Parametres (8082)
   - Service-Enseignants (8083)
   - Service-Infrastructure (8084)
   - Service-Gestion-Pedagogique (8085)
   - Service-Planification-Suivi (8086)
   - Service-Notifications (8087)
5. **Frontend React** (3000)

---

## 📊 URLs Importantes

- **Eureka Dashboard**: http://localhost:8761
- **API Gateway**: http://localhost:8080
- **Frontend**: http://localhost:3000
- **Swagger Auth**: http://localhost:8081/swagger-ui.html
- **Swagger Parametres**: http://localhost:8082/swagger-ui.html
- **Swagger Enseignants**: http://localhost:8083/swagger-ui.html
- **Swagger Infrastructure**: http://localhost:8084/swagger-ui.html
- **Swagger Pedagogique**: http://localhost:8085/swagger-ui.html
- **Swagger Planning**: http://localhost:8086/swagger-ui.html
- **Swagger Notifications**: http://localhost:8087/swagger-ui.html

---

## ✅ État d'Avancement

### Complété (100%)
- [x] Parent POM
- [x] Docker Compose
- [x] Config Server
- [x] Discovery Service (Eureka)
- [x] Gateway Service (JWT + Routing)
- [x] Auth Service (Complet avec JWT, BCrypt, 3 rôles)

### Structure Créée (50%)
- [x] Service-Parametres (structure + POM)
- [x] Service-Enseignants (structure créée)
- [x] Service-Infrastructure (structure créée)
- [x] Service-Gestion-Pedagogique (structure créée)
- [x] Service-Planification-Suivi (structure créée)
- [x] Service-Notifications (structure créée)

### À Compléter
- [ ] Entités pour chaque service (copier depuis monolithe)
- [ ] Repositories Spring Data JPA
- [ ] Services métier
- [ ] Controllers REST
- [ ] Feign Clients pour communication inter-services
- [ ] Frontend React complet

---

## 📝 Prochaines Étapes

1. **Copier les entités** depuis le monolithe vers chaque microservice
2. **Adapter les packages** (enseignement.model → com.uasz.xxx.model)
3. **Remplacer les relations JPA** par des IDs (Long) pour les entités d'autres services
4. **Créer les Feign Clients** pour communication inter-services
5. **Implémenter les repositories** (extends JpaRepository)
6. **Implémenter les services** métier
7. **Implémenter les controllers** REST
8. **Créer le frontend React** avec les 3 interfaces (ADMIN, ENSEIGNANT, ETUDIANT)
9. **Tester l'ensemble** avec Docker Compose

---

## 🎯 Résumé

L'architecture microservices est **fonctionnelle au niveau infrastructure**:
- ✅ Configuration centralisée
- ✅ Service Discovery
- ✅ API Gateway avec JWT
- ✅ Authentification complète

Les **services métier** ont leur structure de base et sont prêts à recevoir:
- Les entités (à copier depuis le monolithe)
- Les repositories
- Les services
- Les controllers
- Les Feign clients

Le projet est **prêt pour la migration complète** des entités et de la logique métier !
