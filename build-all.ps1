# Script PowerShell pour build complet de tous les services
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  BUILD COMPLET - TOUS LES SERVICES" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$services = @(
    "config-server",
    "eureka-server",
    "gateway-service",
    "auth-service",
    "service-parametres",
    "service-enseignants",
    "service-infrastructure",
    "service-gestion-pedagogique",
    "service-planification-suivi"
)

$basePath = "c:/Users/Mamadou/IdeaProjects/GestionEnseignements/GestionEnseignements-Microservices"
$successCount = 0
$failCount = 0

foreach ($service in $services) {
    $servicePath = Join-Path $basePath $service
    Write-Host "`n[$service] D\u00e9marrage du build..." -ForegroundColor Yellow
    
    if (Test-Path $servicePath) {
        Push-Location $servicePath
        
        try {
            $output = mvn clean install -DskipTests 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "  \u2705 [$service] BUILD SUCCESS" -ForegroundColor Green
                $successCount++
            }
            else {
                Write-Host "  \u274c [$service] BUILD FAILED" -ForegroundColor Red
                Write-Host "  Erreur: $output" -ForegroundColor Red
                $failCount++
            }
        }
        catch {
            Write-Host "  \u274c [$service] ERREUR: $_" -ForegroundColor Red
            $failCount++
        }
        finally {
            Pop-Location
        }
    }
    else {
        Write-Host "  \u26a0\ufe0f  [$service] Chemin introuvable: $servicePath" -ForegroundColor Yellow
        $failCount++
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  R\u00c9SULTAT DU BUILD" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  \u2705 Succ\u00e8s: $successCount" -ForegroundColor Green
Write-Host "  \u274c \u00c9checs: $failCount" -ForegroundColor Red
Write-Host "========================================`n" -ForegroundColor Cyan

if ($failCount -eq 0) {
    Write-Host "\u2728 Tous les services ont \u00e9t\u00e9 build\u00e9s avec succ\u00e8s !" -ForegroundColor Green
}
else {
    Write-Host "\u26a0\ufe0f  Certains services ont \u00e9chou\u00e9. V\u00e9rifiez les erreurs ci-dessus." -ForegroundColor Yellow
}
