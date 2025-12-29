# 🚀 GUIDE DE DÉMARRAGE - Étape par Étape

## ✅ Fichiers Créés et Prêts

Tous les fichiers nécessaires ont été créés :

### Config Server ✅
- `ConfigServerApplication.java` ✅
- `application.yml` ✅
- `pom.xml` ✅

### Discovery Service ✅
- `DiscoveryServiceApplication.java` ✅
- `application.yml` ✅
- `pom.xml` ✅

### Gateway Service ✅
- `GatewayServiceApplication.java` ✅
- `JwtUtil.java` ✅
- `JwtAuthenticationFilter.java` ✅
- `application.yml` ✅
- `pom.xml` ✅

### Auth Service ✅
- `AuthServiceApplication.java` ✅
- `Utilisateur.java` (entité) ✅
- `UtilisateurRepository.java` ✅
- `AuthService.java` ✅
- `CustomUserDetailsService.java` ✅
- `SecurityConfig.java` ✅
- `AuthController.java` ✅
- `JwtUtil.java` ✅
- DTOs (LoginRequest, RegisterRequest, AuthResponse) ✅
- `application.yml` ✅
- `pom.xml` ✅

---

## 📋 DÉMARRAGE DANS INTELLIJ IDEA

### Étape 1 : Importer le Projet

1. **Ouvrir IntelliJ IDEA**

2. **File** → **Open**

3. Naviguer vers :
   ```
   c:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices
   ```

4. Sélectionner le fichier **`pom.xml`** (le parent POM)

5. Cliquer **"Open as Project"**

6. ⏳ **ATTENDRE** que IntelliJ télécharge toutes les dépendances Maven
   - Regarder la barre de progression en bas
   - Cela peut prendre 2-5 minutes la première fois

---

### Étape 2 : Démarrer les Services

#### 🔵 SERVICE 1 : Config Server (Port 8888)

1. Dans l'explorateur de projet, naviguer vers :
   ```
   config-server/src/main/java/com/uasz/configserver/ConfigServerApplication.java
   ```

2. **Clic droit** sur `ConfigServerApplication.java`

3. Sélectionner **"Run 'ConfigServerApplication'"**

4. ⏳ **ATTENDRE** dans la console en bas :
   ```
   Started ConfigServerApplication in X.XXX seconds
   ```

5. ✅ **VÉRIFIER** : Ouvrir dans le navigateur
   ```
   http://localhost:8888/actuator/health
   ```
   Doit afficher : `{"status":"UP"}`

**⏰ Attendre 15 secondes avant de continuer**

---

#### 🟢 SERVICE 2 : Discovery Service (Port 8761)

1. Naviguer vers :
   ```
   discovery-service/src/main/java/com/uasz/discovery/DiscoveryServiceApplication.java
   ```

2. **Clic droit** → **"Run 'DiscoveryServiceApplication'"**

3. ⏳ **ATTENDRE** :
   ```
   Started DiscoveryServiceApplication in X.XXX seconds
   ```

4. ✅ **VÉRIFIER** : Ouvrir dans le navigateur
   ```
   http://localhost:8761
   ```
   Le dashboard Eureka doit s'afficher

**⏰ Attendre 30 secondes avant de continuer**

---

#### 🟡 SERVICE 3 : Gateway Service (Port 8080)

1. Naviguer vers :
   ```
   gateway-service/src/main/java/com/uasz/gateway/GatewayServiceApplication.java
   ```

2. **Clic droit** → **"Run 'GatewayServiceApplication'"**

3. ⏳ **ATTENDRE** :
   ```
   Started GatewayServiceApplication in X.XXX seconds
   ```

4. ✅ **VÉRIFIER** sur Eureka :
   ```
   http://localhost:8761
   ```
   Vous devriez voir **GATEWAY-SERVICE** avec status **UP**

**⏰ Attendre 20 secondes avant de continuer**

---

#### 🔴 SERVICE 4 : Auth Service (Port 8081)

1. Naviguer vers :
   ```
   auth-service/src/main/java/com/uasz/auth/AuthServiceApplication.java
   ```

2. **Clic droit** → **"Run 'AuthServiceApplication'"**

3. ⏳ **ATTENDRE** :
   ```
   Started AuthServiceApplication in X.XXX seconds
   ```

4. ✅ **VÉRIFIER** sur Eureka :
   ```
   http://localhost:8761
   ```
   Vous devriez voir **AUTH-SERVICE** avec status **UP**

---

## ✅ VÉRIFICATION FINALE

### 1. Dashboard Eureka
Ouvrir : http://localhost:8761

Vous devriez voir :
```
Instances currently registered with Eureka

Application         Status
GATEWAY-SERVICE     UP (1)
AUTH-SERVICE        UP (1)
```

### 2. Test de l'API

**Ouvrir PowerShell** et tester :

**Créer un utilisateur ADMIN** :
```powershell
curl -X POST http://localhost:8080/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{\"username\":\"admin\",\"password\":\"admin123\",\"email\":\"admin@uasz.sn\",\"role\":\"ADMIN\"}'
```

**Se connecter** :
```powershell
curl -X POST http://localhost:8080/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"username\":\"admin\",\"password\":\"admin123\"}'
```

**Réponse attendue** :
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "admin",
  "email": "admin@uasz.sn",
  "role": "ADMIN",
  "userId": 1
}
```

### 3. Swagger UI
Ouvrir : http://localhost:8081/swagger-ui.html

Vous pouvez tester tous les endpoints directement depuis l'interface Swagger.

---

## 🎯 RÉCAPITULATIF

| Service | Port | URL | Status |
|---------|------|-----|--------|
| Config Server | 8888 | http://localhost:8888/actuator/health | ✅ |
| Discovery (Eureka) | 8761 | http://localhost:8761 | ✅ |
| Gateway | 8080 | http://localhost:8080 | ✅ |
| Auth Service | 8081 | http://localhost:8081/swagger-ui.html | ✅ |

---

## ⚠️ En Cas de Problème

### Erreur : "Port already in use"
**Solution** : Un service est déjà en cours d'exécution
```powershell
# Trouver le processus sur le port 8888 (exemple)
netstat -ano | findstr :8888

# Tuer le processus (remplacer PID par le numéro trouvé)
taskkill /PID <PID> /F
```

### Erreur : "Cannot connect to database"
**Solution** : MySQL n'est pas démarré
- Démarrer MySQL depuis les services Windows
- Ou créer les bases de données manuellement

### Erreur : Dépendances Maven non téléchargées
**Solution** :
1. Clic droit sur le projet dans IntelliJ
2. **Maven** → **Reload Project**
3. Attendre le téléchargement complet

---

## 🎉 FÉLICITATIONS !

Votre architecture microservices est maintenant **opérationnelle** !

**Prochaines étapes** :
1. ✅ Infrastructure complète et fonctionnelle
2. ⏳ Compléter les 6 services métier restants
3. ⏳ Créer le frontend React

Consultez `ARCHITECTURE.md` pour les détails complets de l'architecture.
