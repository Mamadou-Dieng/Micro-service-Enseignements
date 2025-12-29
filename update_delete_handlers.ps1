# Script PowerShell pour mettre à jour toutes les fonctions handleDelete
# Ce script ajoute des alerts de succès/erreur et des logs console

$pages = @(
    @{File = "ClassePage.jsx"; Entity = "classe"; Message = "Classe" },
    @{File = "GroupePage.jsx"; Entity = "groupe"; Message = "Groupe" },
    @{File = "SemestrePage.jsx"; Entity = "semestre"; Message = "Semestre" },
    @{File = "EtudiantPage.jsx"; Entity = "etudiant"; Message = "Étudiant" }
)

$basePath = "c:/Users/Mamadou/IdeaProjects/GestionEnseignements/GestionEnseignements-Microservices/frontend/src/pages/parametres"

foreach ($page in $pages) {
    $filePath = Join-Path $basePath $page.File
    Write-Host "Traitement de $($page.File)..." -ForegroundColor Cyan
    
    if (Test-Path $filePath) {
        $content = Get-Content $filePath -Raw
        
        # Pattern à rechercher (simplifié)
        $oldPattern = "setError\(`"Erreur lors de la suppression\.`"\);"
        $newPattern = @"
console.error("Erreur de suppression:", err);
                const message = err.response?.data?.message || err.message || "Erreur inconnue";
                alert(``❌ Erreur lors de la suppression : `${message}``);
                setError(``Erreur lors de la suppression : `${message}``);
"@
        
        if ($content -match $oldPattern) {
            $content = $content -replace $oldPattern, $newPattern
            Set-Content -Path $filePath -Value $content -NoNewline
            Write-Host "  ✅ $($page.File) mis à jour" -ForegroundColor Green
        }
        else {
            Write-Host "  ⚠️  Pattern non trouvé dans $($page.File)" -ForegroundColor Yellow
        }
    }
    else {
        Write-Host "  ❌ Fichier non trouvé: $filePath" -ForegroundColor Red
    }
}

Write-Host "`nTerminé!" -ForegroundColor Green
