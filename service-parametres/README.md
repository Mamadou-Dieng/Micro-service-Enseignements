# Service des Paramètres

## 📋 Description
Service responsable de la gestion des paramètres universitaires (Facultés, Départements, Classes, Groupes, etc.).

## 🎯 Fonctionnalités

### Gestion Hiérarchique
- Facultés
- Départements  
- Classes (L1, L2, L3, M1, M2)
- Groupes (TD, TP)
- Niveaux et Filières

### Enseignements
- Éléments constitutifs (EC)
- Unités d'enseignement (UE)
- Maquettes pédagogiques
- Volume horaire

## 📡 API Endpoints

### Facultés
```
GET /api/parametres/facultes
POST /api/parametres/facultes
PUT /api/parametres/facultes/{id}
DELETE /api/parametres/facultes/{id}
```

### Départements
```
GET /api/parametres/departements
GET /api/parametres/departements/faculte/{faculteId}
POST /api/parametres/departements
PUT /api/parametres/departements/{id}
DELETE /api/parametres/departements/{id}
```

### Classes
```
GET /api/parametres/classes
GET /api/parametres/classes/departement/{deptId}
POST /api/parametres/classes
PUT /api/parametres/classes/{id}
DELETE /api/parametres/classes/{id}
```

### Groupes
```
GET /api/parametres/groupes
GET /api/parametres/classes/{classeId}/groupes
POST /api/parametres/groupes
PUT /api/parametres/groupes/{id}
DELETE /api/parametres/groupes/{id}
```

### Enseignements
```
GET /api/parametres/enseignements
GET /api/parametres/enseignements/classe/{classeId}
POST /api/parametres/enseignements
PUT /api/parametres/enseignements/{id}
DELETE /api/parametres/enseignements/{id}
```

## 🗄️ Modèle de Données

**Faculté**
- id, code, intitule

**Département**
- id, code, intitule, faculte_id

**Classe**
- id, code, intitule, niveau, departement_id

**Groupe**
- id, code, intitule, type (TD/TP), classe_id

**Enseignement**
- id, code, intitule, type (EC/UE), volume_horaire, classe_id

## 🔧 Configuration

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/parametres_db
    username: root
    password: root
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
```

## 🔐 Sécurité

- JWT validation via Gateway
- Rôle **ADMIN** requis pour modifications
- Lecture accessible à tous les rôles authentifiés

## 📊 Relations

```
Faculté 1---* Département
Département 1---* Classe
Classe 1---* Groupe
Classe 1---* Enseignement
```

## 🧪 Tests

```bash
mvn test
```

## 📝 Exemple d'utilisation

### Créer une Faculté
```bash
curl -X POST http://localhost:8082/api/parametres/facultes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{
    "code": "FST",
    "intitule": "Faculté des Sciences et Technologies"
  }'
```

## 👤 Auteur
Aly8984488
