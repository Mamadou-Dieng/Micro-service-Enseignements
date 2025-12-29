# Script de démarrage avec Maven Wrapper (mvnw)
# Ce script utilise le wrapper Maven qui ne nécessite pas d'installation Maven

$baseDir = "c:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  UASZ Microservices - Démarrage" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Vérifier si Maven est installé
$mavenInstalled = Get-Command mvn -ErrorAction SilentlyContinue

if (-not $mavenInstalled) {
    Write-Host "Maven n'est pas installé sur votre système." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "SOLUTIONS RECOMMANDÉES:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Option 1: Utiliser Docker Compose (RECOMMANDÉ)" -ForegroundColor Green
    Write-Host "  cd $baseDir" -ForegroundColor White
    Write-Host "  docker-compose up -d" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 2: Installer Maven" -ForegroundColor Yellow
    Write-Host "  1. Télécharger: https://maven.apache.org/download.cgi" -ForegroundColor White
    Write-Host "  2. Extraire dans C:\Program Files\Apache\maven" -ForegroundColor White
    Write-Host "  3. Ajouter au PATH: C:\Program Files\Apache\maven\bin" -ForegroundColor White
    Write-Host ""
    Write-Host "Option 3: Utiliser IntelliJ IDEA ou Eclipse" -ForegroundColor Yellow
    Write-Host "  - Importer le projet parent (pom.xml)" -ForegroundColor White
    Write-Host "  - Démarrer chaque service depuis l'IDE" -ForegroundColor White
    Write-Host ""
    
    # Proposer Docker Compose
    Write-Host "Voulez-vous démarrer avec Docker Compose maintenant? (O/N)" -ForegroundColor Cyan
    $response = Read-Host
    
    if ($response -eq "O" -or $response -eq "o") {
        Write-Host ""
        Write-Host "Démarrage avec Docker Compose..." -ForegroundColor Green
        Set-Location $baseDir
        docker-compose up -d
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "Services démarrés avec succès!" -ForegroundColor Green
            Write-Host "Vérifier les logs: docker-compose logs -f" -ForegroundColor White
            Write-Host "Eureka Dashboard: http://localhost:8761" -ForegroundColor White
        }
        else {
            Write-Host ""
            Write-Host "Erreur lors du démarrage Docker Compose" -ForegroundColor Red
            Write-Host "Vérifiez que Docker Desktop est démarré" -ForegroundColor Yellow
        }
    }
    
    exit
}

# Si Maven est installé, continuer avec le démarrage normal
function Start-Service {
    param(
        [string]$ServiceName,
        [string]$ServicePath,
        [int]$WaitSeconds = 0
    )
    
    Write-Host "Démarrage de $ServiceName..." -ForegroundColor Yellow
    
    $servicePath = Join-Path $baseDir $ServicePath
    
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$servicePath'; mvn spring-boot:run" -WindowStyle Normal
    
    if ($WaitSeconds -gt 0) {
        Write-Host "  Attente de $WaitSeconds secondes..." -ForegroundColor Gray
        Start-Sleep -Seconds $WaitSeconds
    }
    
    Write-Host "  $ServiceName démarré" -ForegroundColor Green
    Write-Host ""
}

Write-Host "1/4 Config Server (Port 8888)" -ForegroundColor Cyan
Start-Service -ServiceName "Config Server" -ServicePath "config-server" -WaitSeconds 15

Write-Host "2/4 Discovery Service - Eureka (Port 8761)" -ForegroundColor Cyan
Start-Service -ServiceName "Discovery Service" -ServicePath "discovery-service" -WaitSeconds 30

Write-Host "3/4 Gateway Service (Port 8080)" -ForegroundColor Cyan
Start-Service -ServiceName "Gateway Service" -ServicePath "gateway-service" -WaitSeconds 20

Write-Host "4/4 Auth Service (Port 8081)" -ForegroundColor Cyan
Start-Service -ServiceName "Auth Service" -ServicePath "auth-service" -WaitSeconds 10

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  Tous les services sont démarrés !" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "URLs importantes:" -ForegroundColor Cyan
Write-Host "  - Eureka Dashboard: http://localhost:8761" -ForegroundColor White
Write-Host "  - API Gateway: http://localhost:8080" -ForegroundColor White
Write-Host "  - Swagger Auth: http://localhost:8081/swagger-ui.html" -ForegroundColor White
