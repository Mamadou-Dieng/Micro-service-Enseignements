# Script pour arrêter tous les services
# Usage: .\stop-all.ps1

Write-Host "Arrêt de tous les services Spring Boot..." -ForegroundColor Yellow

# Trouver tous les processus Java qui exécutent Spring Boot
$javaProcesses = Get-Process -Name "java" -ErrorAction SilentlyContinue

if ($javaProcesses) {
    foreach ($process in $javaProcesses) {
        $commandLine = (Get-WmiObject Win32_Process -Filter "ProcessId = $($process.Id)").CommandLine
        
        if ($commandLine -like "*spring-boot*" -or $commandLine -like "*ConfigServerApplication*" -or $commandLine -like "*DiscoveryServiceApplication*" -or $commandLine -like "*GatewayServiceApplication*" -or $commandLine -like "*AuthServiceApplication*") {
            Write-Host "Arrêt du processus: $($process.Id)" -ForegroundColor Red
            Stop-Process -Id $process.Id -Force
        }
    }
    Write-Host ""
    Write-Host "Tous les services ont été arrêtés" -ForegroundColor Green
}
else {
    Write-Host "Aucun service Spring Boot en cours d'exécution" -ForegroundColor Gray
}
