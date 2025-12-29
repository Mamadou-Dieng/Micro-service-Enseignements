#!/usr/bin/env python3
"""
Script de migration automatique des entités du monolithe vers les microservices
"""

import os
import shutil
from pathlib import Path

# Configuration
MONOLITH_BASE = r"c:\Users\Mamadou\IdeaProjects\GestionEnseignements\src\main\java\enseignement"
MICROSERVICES_BASE = r"c:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices"

# Mapping des entités vers les microservices
ENTITY_MAPPING = {
    "service-parametres": [
        "Cycle", "Niveau", "Filiere", "Semestre", 
        "Formation", "Classe", "Ue", "Ec"
    ],
    "service-enseignants": [
        "Enseignant"
    ],
    "service-infrastructure": [
        "Batiment", "Salle"
    ],
    "service-gestion-pedagogique": [
        "Maquette", "ChoixEnseignement", "ChoixUe", 
        "Voeu", "Repartition"
    ],
    "service-planification-suivi": [
        "Groupe", "Enseignement", "Emploi", 
        "Seance", "Deroulement"
    ],
    "service-notifications": [
        "Notification"
    ]
}

def copy_entity(entity_name, service_name):
    """Copie une entité du monolithe vers le microservice approprié"""
    source_file = Path(MONOLITH_BASE) / "model" / f"{entity_name}.java"
    
    # Déterminer le package du service
    package_name = service_name.replace("-", "")
    dest_dir = Path(MICROSERVICES_BASE) / service_name / "src" / "main" / "java" / "com" / "uasz" / package_name / "model"
    dest_dir.mkdir(parents=True, exist_ok=True)
    
    dest_file = dest_dir / f"{entity_name}.java"
    
    if source_file.exists():
        # Lire le contenu
        with open(source_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Adapter le package
        content = content.replace(
            "package enseignement.model;",
            f"package com.uasz.{package_name}.model;"
        )
        
        # Écrire dans le nouveau fichier
        with open(dest_file, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print(f"✓ Copié: {entity_name} -> {service_name}")
        return True
    else:
        print(f"✗ Non trouvé: {entity_name}")
        return False

def main():
    print("🚀 Migration des entités du monolithe vers les microservices\n")
    
    total = 0
    success = 0
    
    for service_name, entities in ENTITY_MAPPING.items():
        print(f"\n📦 Service: {service_name}")
        for entity in entities:
            total += 1
            if copy_entity(entity, service_name):
                success += 1
    
    print(f"\n✅ Migration terminée: {success}/{total} entités copiées")

if __name__ == "__main__":
    main()
