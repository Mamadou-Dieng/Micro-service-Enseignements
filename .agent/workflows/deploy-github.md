---
description: Déployer les microservices sur GitHub
---

# Workflow de Déploiement GitHub

Ce workflow vous guide à travers les étapes pour déployer vos microservices sur GitHub.

## Étapes

### 1. Vérifier que vous êtes dans le bon répertoire

```powershell
cd c:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices
```

### 2. Vérifier le statut Git actuel

```powershell
git status
```

Si vous voyez "fatal: not a git repository", continuez avec l'étape 3. Sinon, passez à l'étape 6.

### 3. Initialiser le dépôt Git

// turbo
```powershell
git init
```

### 4. Ajouter tous les fichiers au staging area

// turbo
```powershell
git add .
```

### 5. Créer le premier commit

```powershell
git commit -m "Initial commit: Microservices architecture setup"
```

### 6. Créer un nouveau dépôt sur GitHub

1. Allez sur https://github.com et connectez-vous
2. Cliquez sur le bouton "+" en haut à droite et sélectionnez "New repository"
3. Nommez le dépôt: `GestionEnseignements-Microservices`
4. Choisissez la visibilité (Public ou Private)
5. **NE PAS** cocher "Initialize this repository with a README"
6. Cliquez sur "Create repository"
7. Copiez l'URL du dépôt (format: `https://github.com/votre-username/GestionEnseignements-Microservices.git`)

### 7. Connecter le dépôt local au dépôt GitHub

```powershell
git remote add origin https://github.com/VOTRE-USERNAME/GestionEnseignements-Microservices.git
```

**Remplacez `VOTRE-USERNAME` par votre nom d'utilisateur GitHub réel.**

### 8. Renommer la branche principale en 'main'

// turbo
```powershell
git branch -M main
```

### 9. Pousser le code vers GitHub

```powershell
git push -u origin main
```

**Note**: Si c'est votre première fois, Git vous demandera de vous authentifier. Sur Windows, vous devrez utiliser un Personal Access Token (PAT) au lieu d'un mot de passe.

### 10. Créer un Personal Access Token (si nécessaire)

Si Git vous demande un mot de passe:

1. Allez dans GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Cliquez sur "Generate new token (classic)"
3. Donnez un nom descriptif (ex: "GestionEnseignements Dev")
4. Sélectionnez le scope `repo` (accès complet aux dépôts)
5. Cliquez sur "Generate token"
6. **COPIEZ LE TOKEN IMMÉDIATEMENT** (vous ne pourrez plus le revoir)
7. Utilisez ce token comme mot de passe lors du push

### 11. Vérifier le déploiement

1. Ouvrez votre navigateur et allez sur `https://github.com/VOTRE-USERNAME/GestionEnseignements-Microservices`
2. Vérifiez que tous vos fichiers sont présents
3. Vérifiez qu'aucun fichier sensible (.env, credentials) n'a été poussé

## Workflow pour les Futures Mises à Jour

Une fois le dépôt initial configuré, utilisez ce workflow pour les modifications futures:

```powershell
# 1. Vérifier les modifications
git status

# 2. Ajouter les fichiers modifiés
git add .

# 3. Commiter avec un message descriptif
git commit -m "Description de vos modifications"

# 4. Pousser vers GitHub
git push
```

## Résolution de Problèmes Courants

### Erreur: "Updates were rejected"
**Solution**: Récupérez d'abord les modifications distantes
```powershell
git pull origin main --rebase
git push
```

### Erreur: "remote origin already exists"
**Solution**: Mettez à jour l'URL existante
```powershell
git remote set-url origin https://github.com/VOTRE-USERNAME/GestionEnseignements-Microservices.git
```

### Erreur d'authentification
**Solution**: Utilisez un Personal Access Token au lieu de votre mot de passe

## Ressources

Pour plus de détails, consultez le guide complet de déploiement créé précédemment.
