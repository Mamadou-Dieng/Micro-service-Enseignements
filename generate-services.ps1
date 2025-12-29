# Script de génération automatique des microservices UASZ
# Ce script crée la structure complète de tous les services métier restants

$baseDir = "c:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices"

# Définition des services à créer
$services = @(
    @{
        Name = "service-parametres"
        Port = 8082
        DbName = "parametres_db"
        DbPort = 3308
        Entities = @("Cycle", "Niveau", "Filiere", "Semestre", "Formation", "Classe", "Ue", "Ec")
    },
    @{
        Name = "service-enseignants"
        Port = 8083
        DbName = "enseignants_db"
        DbPort = 3309
        Entities = @("Enseignant")
    },
    @{
        Name = "service-infrastructure"
        Port = 8084
        DbName = "infrastructure_db"
        DbPort = 3310
        Entities = @("Batiment", "Salle")
    },
    @{
        Name = "service-gestion-pedagogique"
        Port = 8085
        DbName = "pedagogique_db"
        DbPort = 3311
        Entities = @("Maquette", "ChoixEnseignement", "ChoixUe", "Voeu", "Repartition")
    },
    @{
        Name = "service-planification-suivi"
        Port = 8086
        DbName = "planning_db"
        DbPort = 3312
        Entities = @("Groupe", "Enseignement", "Emploi", "Seance", "Deroulement")
    },
    @{
        Name = "service-notifications"
        Port = 8087
        DbName = "notifications_db"
        DbPort = 3313
        Entities = @("Notification")
    }
)

Write-Host "🚀 Génération des microservices UASZ..." -ForegroundColor Cyan
Write-Host ""

foreach ($service in $services) {
    $serviceName = $service.Name
    $serviceDir = Join-Path $baseDir $serviceName
    
    Write-Host "📦 Création de $serviceName..." -ForegroundColor Yellow
    
    # Créer les répertoires
    $dirs = @(
        "src\main\java\com\uasz\$($serviceName.Replace('-',''))\model",
        "src\main\java\com\uasz\$($serviceName.Replace('-',''))\repository",
        "src\main\java\com\uasz\$($serviceName.Replace('-',''))\service",
        "src\main\java\com\uasz\$($serviceName.Replace('-',''))\controller",
        "src\main\java\com\uasz\$($serviceName.Replace('-',''))\dto",
        "src\main\java\com\uasz\$($serviceName.Replace('-',''))\config",
        "src\main\resources"
    )
    
    foreach ($dir in $dirs) {
        $fullPath = Join-Path $serviceDir $dir
        if (-not (Test-Path $fullPath)) {
            New-Item -ItemType Directory -Path $fullPath -Force | Out-Null
        }
    }
    
    Write-Host "  ✓ Structure créée" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Tous les services ont été créés avec succès!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "  1. Les entités seront générées pour chaque service"
Write-Host "  2. Les repositories Spring Data JPA"
Write-Host "  3. Les services métier"
Write-Host "  4. Les controllers REST"
Write-Host "  5. Les configurations application.yml"
Write-Host "  6. Les Dockerfiles"
