# GUIDE DE DÉMARRAGE - Solutions selon votre environnement

## ❌ Problème : Maven non installé

Vous avez 3 options pour démarrer les microservices :

---

## ✅ OPTION 1 : Docker Compose (RECOMMANDÉ - Le Plus Simple)

**Avantages** : Pas besoin de Maven, tout est automatique

### Prérequis
- Docker Desktop installé et démarré

### Commandes
```powershell
cd c:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices

# Démarrer tous les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Vérifier l'état
docker-compose ps

# Arrêter
docker-compose down
```

### Vérification
- Eureka: http://localhost:8761
- Gateway: http://localhost:8080
- Auth: http://localhost:8081/swagger-ui.html

---

## ✅ OPTION 2 : Installer Maven

### Étapes d'installation

1. **Télécharger Maven**
   - Aller sur : https://maven.apache.org/download.cgi
   - Télécharger : `apache-maven-3.9.6-bin.zip`

2. **Extraire**
   - Extraire dans : `C:\Program Files\Apache\maven`

3. **Ajouter au PATH**
   ```powershell
   # Ouvrir PowerShell en tant qu'administrateur
   [Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\Program Files\Apache\maven\bin", "Machine")
   ```

4. **Vérifier**
   ```powershell
   # Fermer et rouvrir PowerShell
   mvn -version
   ```

5. **Démarrer les services**
   ```powershell
   .\start-all.ps1
   ```

---

## ✅ OPTION 3 : Utiliser IntelliJ IDEA

**Avantages** : Interface graphique, debugging facile

### Étapes

1. **Ouvrir IntelliJ IDEA**

2. **Importer le projet**
   - File → Open
   - Sélectionner : `GestionEnseignements-Microservices\pom.xml`
   - Choisir "Open as Project"

3. **Attendre l'indexation**
   - IntelliJ va télécharger toutes les dépendances Maven automatiquement

4. **Démarrer les services dans l'ordre**

   **a) Config Server**
   - Ouvrir : `config-server/src/main/java/com/uasz/configserver/ConfigServerApplication.java`
   - Clic droit → Run 'ConfigServerApplication'
   - ⏳ Attendre le message : "Started ConfigServerApplication"

   **b) Discovery Service**
   - Ouvrir : `discovery-service/src/main/java/com/uasz/discovery/DiscoveryServiceApplication.java`
   - Clic droit → Run 'DiscoveryServiceApplication'
   - ⏳ Attendre 30 secondes

   **c) Gateway Service**
   - Ouvrir : `gateway-service/src/main/java/com/uasz/gateway/GatewayServiceApplication.java`
   - Clic droit → Run 'GatewayServiceApplication'
   - ⏳ Attendre 20 secondes

   **d) Auth Service**
   - Ouvrir : `auth-service/src/main/java/com/uasz/auth/AuthServiceApplication.java`
   - Clic droit → Run 'AuthServiceApplication'

5. **Vérifier**
   - Tous les services apparaissent dans l'onglet "Run" en bas
   - Eureka Dashboard : http://localhost:8761

---

## 🎯 Quelle option choisir ?

| Option | Avantages | Inconvénients |
|--------|-----------|---------------|
| **Docker Compose** | ✅ Le plus simple<br>✅ Pas de config<br>✅ Isolation complète | ❌ Nécessite Docker Desktop |
| **Maven** | ✅ Contrôle total<br>✅ Léger | ❌ Installation requise |
| **IntelliJ IDEA** | ✅ Interface graphique<br>✅ Debugging facile<br>✅ Maven intégré | ❌ Nécessite IDE |

---

## 🚀 Recommandation

**Pour le développement** : Utilisez **IntelliJ IDEA** (Option 3)
- Plus facile pour débugger
- Maven est intégré
- Pas besoin d'installer Maven séparément

**Pour la production/démo** : Utilisez **Docker Compose** (Option 1)
- Déploiement en un clic
- Isolation complète
- Facile à partager

---

## 📞 Besoin d'aide ?

Si vous choisissez Docker Compose, exécutez simplement :
```powershell
docker-compose up -d
```

Si vous choisissez IntelliJ, importez le projet et démarrez chaque service manuellement.
