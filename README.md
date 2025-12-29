# Système de Gestion des Enseignements UASZ - Architecture Microservices

## 🏗️ Architecture

Ce projet utilise une architecture microservices avec Spring Cloud et React.

### Microservices (10)

| Service | Port | Base de données | Description |
|---------|------|-----------------|-------------|
| **config-server** | 8888 | - | Configuration centralisée |
| **discovery-service** | 8761 | - | Eureka Server (Service Registry) |
| **gateway-service** | 8080 | - | API Gateway + JWT Validation |
| **auth-service** | 8081 | auth_db | Authentification et utilisateurs |
| **service-parametres** | 8082 | parametres_db | Référentiel universitaire |
| **service-enseignants** | 8083 | enseignants_db | Gestion enseignants |
| **service-infrastructure** | 8084 | infrastructure_db | Bâtiments et salles |
| **service-gestion-pedagogique** | 8085 | pedagogique_db | Maquettes et choix |
| **service-planification-suivi** | 8086 | planning_db | Emplois et déroulement |
| **service-notifications** | 8087 | notifications_db | Notifications |

### Frontend
- **frontend-react** (Port 3000) : Interface utilisateur React

## 👥 Rôles Utilisateurs

- **ADMIN** : Accès complet, gestion de toutes les ressources
- **ENSEIGNANT** : Choix d'enseignements, emploi du temps, déroulement
- **ETUDIANT** : Consultation emploi du temps et progression

## 🚀 Démarrage Rapide

### Prérequis
- Java 17
- Maven 3.8+
- Docker & Docker Compose
- Node.js 18+ (pour le frontend)

### Option 1 : Docker Compose (Recommandé)

```bash
# Construire tous les services
docker-compose build

# Démarrer tous les services
docker-compose up -d

# Vérifier les logs
docker-compose logs -f

# Arrêter tous les services
docker-compose down
```

### Option 2 : Démarrage Manuel

**Ordre de démarrage important :**

```bash
# 1. Config Server
cd config-server
mvn spring-boot:run

# 2. Discovery Service (attendre 30s)
cd discovery-service
mvn spring-boot:run

# 3. Gateway (attendre 30s)
cd gateway-service
mvn spring-boot:run

# 4-10. Services métier (en parallèle)
cd auth-service && mvn spring-boot:run
cd service-parametres && mvn spring-boot:run
cd service-enseignants && mvn spring-boot:run
cd service-infrastructure && mvn spring-boot:run
cd service-gestion-pedagogique && mvn spring-boot:run
cd service-planification-suivi && mvn spring-boot:run
cd service-notifications && mvn spring-boot:run

# Frontend React
cd frontend-react
npm install
npm start
```

## 🔗 URLs Importantes

- **Eureka Dashboard** : http://localhost:8761
- **API Gateway** : http://localhost:8080
- **Frontend React** : http://localhost:3000
- **Swagger Auth** : http://localhost:8081/swagger-ui.html
- **Swagger Parametres** : http://localhost:8082/swagger-ui.html

## 📡 Communication Inter-Services

Les services communiquent via **OpenFeign** :
- Service Discovery via Eureka
- Load Balancing automatique
- Circuit Breaker (Resilience4j)

## 🔐 Sécurité

- **JWT** : Tokens avec expiration 24h
- **RBAC** : Contrôle d'accès basé sur les rôles
- **BCrypt** : Hashage des mots de passe
- **Gateway** : Validation centralisée des tokens

## 📊 Base de Données

Chaque service a sa propre base de données MySQL :
- Isolation complète des données
- Pas de transactions distribuées
- Communication via API uniquement

## 🧪 Tests

```bash
# Tests unitaires
mvn test

# Tests d'intégration
mvn verify -P integration-tests

# Coverage
mvn jacoco:report
```

## 📦 Build Production

```bash
# Build tous les services
mvn clean package -DskipTests

# Build images Docker
docker-compose build

# Push vers registry
docker-compose push
```

## 🛠️ Configuration

Les configurations sont centralisées dans `config-server/src/main/resources/config/`

## 📝 Documentation API

Chaque service expose sa documentation Swagger :
- Format : `http://localhost:{port}/swagger-ui.html`
- OpenAPI 3.0

## 🐛 Troubleshooting

### Service ne démarre pas
```bash
# Vérifier Eureka
curl http://localhost:8761/eureka/apps

# Vérifier logs
docker-compose logs service-name
```

### Erreur de connexion DB
```bash
# Vérifier MySQL
docker-compose ps
docker-compose logs mysql-auth
```

## 📞 Support

Pour toute question : support@uasz.sn
