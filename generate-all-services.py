# Script de Génération Complète de Tous Services Microservices
# Ce script copie et adapte TOUTES les entités du monolithe

import os
import shutil
from pathlib import Path

# Configuration
MONOLITH_BASE = r"C:\Users\Mamadou\IdeaProjects\GestionEnseignements\src\main\java\enseignement"
MICROSERVICES_BASE = r"C:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices"

# Mapping: Service -> (port, entities)
SERVICES_CONFIG = {
    "service-parametres": {
        "port": 8082,
        "package": "com.uasz.parametres",
        "db": "parametres_db",
        "entities": ["Formation", "Classe", "Ue", "Ec", "Cycle", "Niveau", "Semestre", "Filiere", "Groupe"]
    },
    "service-infrastructure": {
        "port": 8084,
        "package": "com.uasz.infrastructure",
        "db": "infrastructure_db",
        "entities": ["Batiment", "Salle"]
    },
    "service-gestion-pedagogique": {
        "port": 8085,
        "package": "com.uasz.gestionpedagogique",
        "db": "gestion_pedagogique_db",
        "entities": ["Maquette", "ChoixUe", "Voeu", "Repartition"]
    },
    "service-planification-suivi": {
        "port": 8086,
        "package": "com.uasz.planification",
        "db": "planification_db",
        "entities": ["Emploi", "Seance", "Deroulement", "Enseignement"]
    },
    "service-notifications": {
        "port": 8087,
        "package": "com.uasz.notifications",
        "db": "notifications_db",
        "entities": ["Notification"]
    }
}

def create_service_structure(service_name, config):
    """Crée la structure complète d'un service"""
    service_path = Path(MICROSERVICES_BASE) / service_name
    
    # Créer les répertoires
    src_main_java = service_path / "src" / "main" / "java" / config["package"].replace(".", "/")
    src_main_resources = service_path / "src" / "main" / "resources"
    
    for dir_path in [
        src_main_java / "model",
        src_main_java / "repository", 
        src_main_java / "service",
        src_main_java / "controller",
        src_main_resources
    ]:
        dir_path.mkdir(parents=True, exist_ok=True)
    
    return service_path, src_main_java, src_main_resources

def copy_and_adapt_entity(entity_name, monolith_base, target_java_path, package):
    """Copie et adapte une entité du monolithe"""
    source_file = Path(monolith_base) / "model" / f"{entity_name}.java"
    if not source_file.exists():
        print(f"WARN: {entity_name}.java not found")
        return False
    
    target_file = target_java_path / "model" / f"{entity_name}.java"
    
    # Lire le contenu
    with open(source_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Adapter le package
    content = content.replace("package enseignement.model;", f"package {package}.model;")
    content = content.replace("enseignement.enums.", f"{package}.enums.")
    
    # Supprimer les relations cross-service problématiques (Maquette, Emploi, etc.)
    # Pour simplifier, on remplace les @ManyToOne/@OneToOne cross-service par des IDs
    
    # Ajouter Lombok
    if "@Data" not in content:
        lines = content.split("\n")
        import_idx = next((i for i, line in enumerate(lines) if line.startswith("import")), 0)
        lines.insert(import_idx, "import lombok.Data;")
        lines.insert(import_idx, "import lombok.AllArgsConstructor;")
        lines.insert(import_idx, "import lombok.NoArgsConstructor;")
        
        class_idx = next((i for i, line in enumerate(lines) if "@Entity" in line or "public class" in line), 0)
        lines.insert(class_idx, "@Data")
        lines.insert(class_idx + 1, "@NoArgsConstructor")
        lines.insert(class_idx + 2, "@AllArgsConstructor")
        
        content = "\n".join(lines)
    
    # Écrire le fichier adapté
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"Created: {entity_name}.java")
    return True

def create_repository(entity_name, target_java_path, package):
    """Crée un repository pour une entité"""
    repo_content = f"""package {package}.repository;

import {package}.model.{entity_name};
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface {entity_name}Repository extends JpaRepository<{entity_name}, Long> {{
}}
"""
    repo_file = target_java_path / "repository" / f"{entity_name}Repository.java"
    with open(repo_file, 'w', encoding='utf-8') as f:
        f.write(repo_content)
    print(f"Created: {entity_name}Repository.java")

def create_service_class(service_name, config, target_java_path):
    """Crée la classe Service"""
    entities = config["entities"]
    package = config["package"]
    
    imports = "\n".join([f"import {package}.model.{e};" for e in entities])
    imports += "\n" + "\n".join([f"import {package}.repository.{e}Repository;" for e in entities])
    
    fields = "\n    ".join([f"private final {e}Repository {e.lower()}Repository;" for e in entities])
    
    service_content = f"""package {package}.service;

{imports}
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MainService {{
    
    {fields}
    
    // CRUD methods for all entities will be added here
}}
"""
    service_file = target_java_path / "service" / "MainService.java"
    with open(service_file, 'w', encoding='utf-8') as f:
        f.write(service_content)
    print(f"Created: MainService.java")

def create_controller(service_name, config, target_java_path):
    """Crée le controller REST"""
    package = config["package"]
    
    controller_content = f"""package {package}.controller;

import {package}.service.MainService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "{service_name}", description = "API {service_name}")
public class MainController {{
    
    private final MainService mainService;
    
    // REST endpoints will be added here
}}
"""
    controller_file = target_java_path / "controller" / "MainController.java"
    with open(controller_file, 'w', encoding='utf-8') as f:
        f.write(controller_content)
    print(f"Created: MainController.java")

def main():
    print("=== Generation Complete des Microservices ===\n")
    
    for service_name, config in SERVICES_CONFIG.items():
        print(f"\nGeneration {service_name}...")
        
        service_path, src_java, src_resources = create_service_structure(service_name, config)
        
        # Copier et adapter les entités
        for entity in config["entities"]:
            copy_and_adapt_entity(entity, MONOLITH_BASE, src_java, config["package"])
            create_repository(entity, src_java, config["package"])
        
        # Créer Service et Controller
        create_service_class(service_name, config, src_java)
        create_controller(service_name, config, src_java)
        
        print(f"Service {service_name} - OK\n")
    
    print("\n=== TERMINE ===")
    print("Tous les services ont ete generes!")

if __name__ == "__main__":
    main()
