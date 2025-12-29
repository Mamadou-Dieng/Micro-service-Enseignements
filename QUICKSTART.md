# 🚀 DÉMARRAGE RAPIDE - UASZ Microservices

## Prérequis
- Java 17
- Maven 3.8+
- MySQL 8.0
- Docker & Docker Compose (optionnel)

## Option 1: Docker Compose (Recommandé)

```bash
cd c:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices

# Démarrer tous les services
docker-compose up -d

# Vérifier les logs
docker-compose logs -f

# Accéder à Eureka Dashboard
http://localhost:8761

# Accéder à Swagger Auth
http://localhost:8081/swagger-ui.html
```

## Option 2: Démarrage Manuel

### 1. Démarrer MySQL
Assurez-vous que MySQL est démarré et créez les bases de données:
```sql
CREATE DATABASE auth_db;
CREATE DATABASE parametres_db;
CREATE DATABASE enseignants_db;
CREATE DATABASE infrastructure_db;
CREATE DATABASE pedagogique_db;
CREATE DATABASE planning_db;
CREATE DATABASE notifications_db;
```

### 2. Démarrer les services (dans l'ordre)

**Terminal 1 - Config Server**:
```bash
cd config-server
mvn spring-boot:run
```
Attendre le message: "Started ConfigServerApplication"

**Terminal 2 - Discovery Service** (attendre 30s):
```bash
cd discovery-service
mvn spring-boot:run
```
Vérifier: http://localhost:8761

**Terminal 3 - Gateway** (attendre 30s):
```bash
cd gateway-service
mvn spring-boot:run
```

**Terminal 4 - Auth Service**:
```bash
cd auth-service
mvn spring-boot:run
```

## Tests Rapides

### 1. Créer un utilisateur ADMIN
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123",
    "email": "admin@uasz.sn",
    "role": "ADMIN"
  }'
```

### 2. Se connecter
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

Copier le `token` de la réponse.

### 3. Tester avec le token
```bash
TOKEN="votre_token_ici"

curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/auth/profile/1
```

## URLs Importantes

| Service | URL | Description |
|---------|-----|-------------|
| Eureka Dashboard | http://localhost:8761 | Service Registry |
| API Gateway | http://localhost:8080 | Point d'entrée unique |
| Auth Service | http://localhost:8081 | Authentification |
| Swagger Auth | http://localhost:8081/swagger-ui.html | Documentation API |

## Prochaines Étapes

1. ✅ Infrastructure opérationnelle
2. ✅ Auth Service fonctionnel
3. ⏳ Compléter les 6 services métier
4. ⏳ Créer le frontend React

Voir `ARCHITECTURE.md` pour les détails complets.
