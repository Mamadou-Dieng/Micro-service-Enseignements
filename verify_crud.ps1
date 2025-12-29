# 1. Create Teacher
Write-Host "Creating Teacher..."
$createBody = @{
    nom                = "Builder"
    prenom             = "Bob"
    emailProfessionnel = "bob.builder@uasz.sn"
    specialite         = "Construction"
    grade              = "VACATAIRE"
    tauxHoraire        = 5000
    heuresMax          = 10
    typeEnseignant     = "VACATAIRE"
} | ConvertTo-Json

$created = Invoke-RestMethod -Method Post -Uri "http://localhost:8083/api/enseignants/vacataires" -ContentType "application/json" -Body $createBody
Write-Host "Created ID: $($created.id)"

# 2. Update Teacher
Write-Host "Updating Teacher..."
$updateBody = @{
    id                 = $created.id
    nom                = "Builder"
    prenom             = "Robert"
    emailProfessionnel = "robert.builder@uasz.sn"
    specialite         = "Construction"
    grade              = "VACATAIRE"
    tauxHoraire        = 6000
    heuresMax          = 15
    typeEnseignant     = "VACATAIRE"
} | ConvertTo-Json

$updated = Invoke-RestMethod -Method Put -Uri "http://localhost:8083/api/enseignants/vacataires/$($created.id)" -ContentType "application/json" -Body $updateBody
Write-Host "Updated Name: $($updated.prenom)"

# 3. Verify Update
if ($updated.prenom -eq "Robert") {
    Write-Host "Update Verified!"
}
else {
    Write-Host "Update Failed!"
}

# 4. Delete Teacher
Write-Host "Deleting Teacher..."
Invoke-RestMethod -Method Delete -Uri "http://localhost:8083/api/enseignants/$($created.id)"

# 5. Verify Deletion
try {
    Invoke-RestMethod -Method Get -Uri "http://localhost:8083/api/enseignants/$($created.id)"
    Write-Host "Deletion Failed! Teacher still exists."
}
catch {
    Write-Host "Deletion Verified! (404 expected)"
}
