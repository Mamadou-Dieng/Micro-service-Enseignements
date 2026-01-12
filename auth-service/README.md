# Service d'Authentification

## 📋 Description
Service responsable de l'authentification et de la gestion des utilisateurs.

## 🔑 Fonctionnalités

### Authentification
- Login avec email/password
- Génération de tokens JWT
- Refresh tokens
- Logout

### Gestion des Utilisateurs
- Création d'utilisateurs
- Mise à jour du profil
- Gestion des rôles (ADMIN, ENSEIGNANT, ETUDIANT)
- Activation/Désactivation de compte

## 🔐 Sécurité

- **BCrypt** : Hash des mots de passe avec salt
- **JWT** : Tokens signés avec clé secrète
- **Expiration** : 24h pour access token, 7j pour refresh token
- **Validation** : Vérification des tokens dans le Gateway

## 📡 API Endpoints

### Authentication
```
POST /api/auth/login
POST /api/auth/register
POST /api/auth/refresh
POST /api/auth/logout
```

### Users Management
```
GET /api/users
GET /api/users/{id}
POST /api/users
PUT /api/users/{id}
DELETE /api/users/{id}
```

## 🗄️ Base de Données

**Table: users**
- id (Long, PK)
- email (String, unique)
- password (String, hashed)
- nom (String)
- prenom (String)
- role (Enum)
- enabled (Boolean)
- created_at (Timestamp)
- updated_at (Timestamp)

## 🚀 Configuration

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/auth_db
    username: root
    password: root
  
jwt:
  secret: ${JWT_SECRET}
  expiration: 86400000 # 24h
```

## 📝 Exemple d'utilisation

### Login
```bash
curl -X POST http://localhost:8081/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@uasz.sn",
    "password": "admin123"
  }'
```

### Response
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "expiresIn": 86400000,
  "user": {
    "id": 1,
    "email": "admin@uasz.sn",
    "role": "ADMIN"
  }
}
```

## 🧪 Tests

```bash
mvn test
```

## 👤 Auteur
AbdouGUEYE4
