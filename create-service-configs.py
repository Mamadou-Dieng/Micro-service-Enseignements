# Script pour créer pom.xml, application.yml, Dockerfile et Application.java pour tous les services

import os
from pathlib import Path

MICROSERVICES_BASE = r"C:\Users\Mamadou\IdeaProjects\GestionEnseignements\GestionEnseignements-Microservices"

SERVICES = [
    {
        "name": "service-infrastructure",
        "port": 8084,
        "package": "com.uasz.infrastructure",
        "db": "infrastructure_db",
        "displayName": "Service Infrastructure"
    },
    {
        "name": "service-gestion-pedagogique", 
        "port": 8085,
        "package": "com.uasz.gestionpedagogique",
        "db": "gestion_pedagogique_db",
        "displayName": "Service Gestion Pedagogique"
    },
    {
        "name": "service-planification-suivi",
        "port": 8086,
        "package": "com.uasz.planification",
        "db": "planification_db",
        "displayName": "Service Planification Suivi"
    },
    {
        "name": "service-notifications",
        "port": 8087,
        "package": "com.uasz.notifications",
        "db": "notifications_db",
        "displayName": "Service Notifications"
    }
]

def create_pom(service):
    pom = f'''<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>com.uasz.enseignement</groupId>
        <artifactId>gestion-enseignements-parent</artifactId>
        <version>1.0.0</version>
        <relativePath>../pom.xml</relativePath>
    </parent>

    <artifactId>{service["name"]}</artifactId>
    <name>{service["displayName"]}</name>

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
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <optional>true</optional>
        </dependency>
        <dependency>
            <groupId>org.springdoc</groupId>
            <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
            <version>2.3.0</version>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>'''
    
    return pom

def create_application_yml(service):
    yml = f'''server:
  port: {service["port"]}

spring:
  application:
    name: {service["name"]}
  datasource:
    url: jdbc:mysql://localhost:3306/{service["db"]}?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true
    username: root
    password:
    driver-class-name: com.mysql.cj.jdbc.Driver
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
    properties:
      hibernate:
        dialect: org.hibernate.dialect.MySQLDialect
        format_sql: true

eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
    fetch-registry: true
    register-with-eureka: true
  instance:
    prefer-ip-address: true

springdoc:
  api-docs:
    path: /api-docs
  swagger-ui:
    path: /swagger-ui.html

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
'''
    return yml

def create_dockerfile(service):
    return f'''FROM openjdk:17-jdk-slim
VOLUME /tmp
ARG JAR_FILE=target/*.jar
COPY ${{JAR_FILE}} app.jar
ENTRYPOINT ["java","-jar","/app.jar"]
EXPOSE {service["port"]}
'''

def create_application_java(service):
    class_name = ''.join([word.capitalize() for word in service["name"].split('-')])
    return f'''package {service["package"]};

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class {class_name}Application {{
    public static void main(String[] args) {{
        SpringApplication.run({class_name}Application.class, args);
    }}
}}
'''

def main():
    for service in SERVICES:
        service_path = Path(MICROSERVICES_BASE) / service["name"]
        
        # Créer pom.xml
        pom_path = service_path / "pom.xml"
        with open(pom_path, 'w', encoding='utf-8') as f:
            f.write(create_pom(service))
        print(f"Created: {service['name']}/pom.xml")
        
        # Créer application.yml
        resources_path = service_path / "src" / "main" / "resources"
        resources_path.mkdir(parents=True, exist_ok=True)
        yml_path = resources_path / "application.yml"
        with open(yml_path, 'w', encoding='utf-8') as f:
            f.write(create_application_yml(service))
        print(f"Created: {service['name']}/application.yml")
        
        # Créer Dockerfile
        dockerfile_path = service_path / "Dockerfile"
        with open(dockerfile_path, 'w', encoding='utf-8') as f:
            f.write(create_dockerfile(service))
        print(f"Created: {service['name']}/Dockerfile")
        
        # Créer Application.java
        package_path = service_path / "src" / "main" / "java" /service["package"].replace(".", "/")
        package_path.mkdir(parents=True, exist_ok=True)
        class_name = ''.join([word.capitalize() for word in service["name"].split('-')])
        app_path = package_path / f"{class_name}Application.java"
        with open(app_path, 'w', encoding='utf-8') as f:
            f.write(create_application_java(service))
        print(f"Created: {service['name']}/{class_name}Application.java")
        
        print(f"{service['name']} - COMPLETE\\n")
    
    print("\\n=== ALL SERVICES CONFIGURED ===")

if __name__ == "__main__":
    main()
