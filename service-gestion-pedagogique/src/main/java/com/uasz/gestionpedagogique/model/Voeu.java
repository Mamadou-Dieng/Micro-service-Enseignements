package com.uasz.gestionpedagogique.model;

import com.uasz.gestionpedagogique.enums.StatutChoix;
import com.uasz.gestionpedagogique.enums.TypeEnseignement;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Entité Voeu : représente le choix d'un enseignant pour un EC.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Voeu {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long enseignantId; // Ref vers Service-Enseignants
    private Long ecId; // Ref vers Service-Parametres

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TypeEnseignement type;

    @Enumerated(EnumType.STRING)
    private StatutChoix statut = StatutChoix.SOUMIS;

    private LocalDateTime dateSoumission = LocalDateTime.now();

    private String commentaire;
}
