package com.uasz.parametres.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

/**
 * ENTITÉ : Filiere
 * REPRÉSENTE : Une filière académique (ex: Informatique, Mathématiques,
 * Physique)
 *
 * RESPONSABILITÉ : Stocker les informations de base d'une filière universitaire
 * RELATIONS : Associée à plusieurs Formation via la relation dans Formation
 *
 * @author [Votre nom]
 * @version 1.0
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "Filieres") // 🗂️ Nom personnalisé de la table en base de données
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Filiere {

    // === IDENTIFIANT PRIMAIRE ===
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // 🔑 Auto-incrémenté par la base
    private Long id;

    // === ATTRIBUTS DE BASE ===
    private String libelle; // 📝 Nom complet de la filière (ex: "Informatique Fondamentale")
    private String description; // 📋 Description détaillée de la filière

}