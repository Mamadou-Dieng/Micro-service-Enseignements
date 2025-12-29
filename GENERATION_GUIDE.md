# GUIDE DE GÉNÉRATION RAPIDE DES MICROSERVICES

Ce document contient les templates pour générer rapidement tous les microservices restants.

## Services à créer

1. **service-parametres** (Port 8082) - RÉFÉRENTIEL CENTRAL
2. **service-enseignants** (Port 8083)
3. **service-infrastructure** (Port 8084)
4. **service-gestion-pedagogique** (Port 8085)
5. **service-planification-suivi** (Port 8086)
6. **service-notifications** (Port 8087)

## Structure standard pour chaque service

```
service-xxx/
├── pom.xml
├── Dockerfile
├── src/main/
│   ├── java/com/uasz/xxx/
│   │   ├── ServiceApplication.java
│   │   ├── model/
│   │   ├── repository/
│   │   ├── service/
│   │   └── controller/
│   └── resources/
│       └── application.yml
```

## Template POM.XML (standard pour tous)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project>
    <parent>
        <groupId>com.uasz.enseignement</groupId>
        <artifactId>gestion-enseignements-parent</artifactId>
        <version>1.0.0</version>
    </parent>
    
    <artifactId>SERVICE_NAME</artifactId>
    
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-openfeign</artifactId>
        </dependency>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
        </dependency>
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springdoc</groupId>
            <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
        </dependency>
    </dependencies>
</project>
```

## Template APPLICATION.YML

```yaml
server:
  port: PORT_NUMBER

spring:
  application:
    name: SERVICE_NAME
  datasource:
    url: jdbc:mysql://localhost:DB_PORT/DB_NAME?createDatabaseIfNotExist=true
    username: root
    password: root
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true

eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/

springdoc:
  swagger-ui:
    path: /swagger-ui.html
```

## Template Dockerfile

```dockerfile
FROM openjdk:17-jdk-slim
VOLUME /tmp
ARG JAR_FILE=target/*.jar
COPY ${JAR_FILE} app.jar
ENTRYPOINT ["java","-jar","/app.jar"]
EXPOSE PORT_NUMBER
```

## Entités par Service

### SERVICE-PARAMETRES (8 entités)
- Cycle (id, nom, description)
- Niveau (id, nom, cycleId)
- Filiere (id, nom, code)
- Semestre (id, numero, anneeUniversitaire)
- Formation (id, nom, niveauId, filiereId)
- Classe (id, libelle, effectif, formationId)
- Ue (id, code, libelle, credits, semestreId)
- Ec (id, nom, code, vhCm, vhTd, vhTp, coefficient, ueId)

### SERVICE-ENSEIGNANTS (1 entité)
- Enseignant (id, matricule, nom, prenom, email, grade, specialite, type: PER/VACATAIRE, utilisateurId)

### SERVICE-INFRASTRUCTURE (2 entités)
- Batiment (id, nom, code, adresse)
- Salle (id, nom, numero, capacite, type, batimentId)

### SERVICE-GESTION-PEDAGOGIQUE (5 entités)
- Maquette (id, classeId, ueId, ecId, semestreId)
- ChoixEnseignement (id, enseignantId, ecId, statut, dateChoix)
- ChoixUe (id, enseignantId, ueId, statut)
- Voeu (id, enseignantId, ecId, priorite, statut)
- Repartition (id, enseignantId, ecId, classeId, vhAttribue)

### SERVICE-PLANIFICATION-SUIVI (5 entités)
- Groupe (id, nom, classeId, effectif)
- Enseignement (id, ecId, classeId, enseignantId, semestreId)
- Emploi (id, jour, heureDebut, heureFin, salleId, enseignementId, groupeId)
- Seance (id, date, heureDebut, heureFin, type, emploiId, statut)
- Deroulement (id, seanceId, enseignantId, heuresEffectuees, contenu, dateRemplissage)

### SERVICE-NOTIFICATIONS (1 entité)
- Notification (id, destinataireId, titre, message, type, lu, dateCreation)

## Prochaines étapes

1. Copier les entités depuis le monolithe
2. Créer les repositories (extends JpaRepository)
3. Créer les services métier
4. Créer les controllers REST
5. Ajouter les Feign Clients pour communication inter-services
6. Tester avec Docker Compose
