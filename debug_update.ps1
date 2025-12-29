try {
    # 1. Create
    $createBody = @{
        nom                = "DebugTeacher"
        prenom             = "Bob"
        emailProfessionnel = "debug.bob@uasz.sn"
        specialite         = "Debug"
        grade              = "VACATAIRE"
        tauxHoraire        = 5000
        heuresMax          = 10
        typeEnseignant     = "VACATAIRE"
    } | ConvertTo-Json
    
    Write-Host "Creating..."
    $created = Invoke-RestMethod -Method Post -Uri "http://localhost:8083/api/enseignants/vacataires" -ContentType "application/json" -Body $createBody
    Write-Host "Created ID: $($created.id)"

    # 2. Update
    $updateBody = @{
        id                 = $created.id
        nom                = "DebugTeacherUpdated"
        prenom             = "Bob"
        emailProfessionnel = "debug.bob@uasz.sn"
        specialite         = "Debug"
        grade              = "VACATAIRE"
        tauxHoraire        = 6000
        heuresMax          = 15
        typeEnseignant     = "VACATAIRE"
    } | ConvertTo-Json

    Write-Host "Updating..."
    $updated = Invoke-RestMethod -Method Put -Uri "http://localhost:8083/api/enseignants/vacataires/$($created.id)" -ContentType "application/json" -Body $updateBody
    Write-Host "Success!"
}
catch {
    Write-Host "Error Caught!"
    if ($_.Exception.Response) {
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $body = $reader.ReadToEnd()
        Write-Host "Response Body: $body"
    }
    else {
        Write-Host $_.Exception.Message
    }
}
