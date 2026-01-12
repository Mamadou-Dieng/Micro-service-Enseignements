# Service de Planification et Suivi

## 📋 Description
Service responsable de la planification des emplois du temps et du suivi du déroulement des cours.

## 🎯 Fonctionnalités

### Planification
- Création d'emplois du temps
- Génération automatique selon les contraintes
- Gestion des disponibilités enseignants/salles
- Gestion des conflits horaires

### Suivi du Déroulement
- Pointage des séances
- Suivi de la progression
- Validation des heures effectuées
- Statistiques de présence

## 📡 API Endpoints

### Emplois du Temps
```
GET /api/planning
GET /api/planning/enseignant/{id}
GET /api/planning/groupe/{id}
POST /api/planning
PUT /api/planning/{id}
DELETE /api/planning/{id}
```

### Suivi Déroulement
```
GET /api/deroulement/enseignement/{id}
POST /api/deroulement/pointer
PUT /api/deroulement/{id}/valider
GET /api/deroulement/statistiques/{enseignantId}
```

## 🗄️ Base de Données

**Table: seances**
- id (Long, PK)
- enseignement_id (Long, FK)
- enseignant_id (Long, FK)
- groupe_id (Long, FK)
- salle_id (Long, FK)
- date (Date)
- heure_debut (Time)
- heure_fin (Time)
- statut (Enum: PLANIFIE, EFFECTUE, ANNULE)
- created_at (Timestamp)

**Table: deroulement**
- id (Long, PK)
- seance_id (Long, FK)
- date_realisation (Timestamp)
- duree_effective (Integer)
- observations (Text)
- valide (Boolean)
- validateur_id (Long, FK)

## 🔧 Configuration

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/planning_db
    username: root
    password: root

feign:
  clients:
    parametres-service: http://SERVICE-PARAMETRES
    infrastructure-service: http://SERVICE-INFRASTRUCTURE
    enseignants-service: http://SERVICE-ENSEIGNANTS
```

## 🚀 Algorithme de Génération

Le service utilise un algorithme de backtracking pour générer les emplois du temps :

1. Tri des enseignements par contraintes
2. Attribution progressive des créneaux
3. Vérification des conflits (enseignant, salle, groupe)
4. Backtrack en cas de conflit
5. Optimisation de la répartition

## 📊 Contraintes gérées

- ✅ Disponibilités enseignants
- ✅ Capacité des salles
- ✅ Chevauchements groupes
- ✅ Temps de pause minimum
- ✅ Équilibrage hebdomadaire
- ✅ Préférences horaires

## 🧪 Tests

```bash
mvn test
```

## 👤 Développeur
Mamadou Dieng
