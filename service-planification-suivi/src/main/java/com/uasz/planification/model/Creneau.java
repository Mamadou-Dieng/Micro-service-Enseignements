package com.uasz.planification.model;

import com.uasz.planification.enums.TypeSeance;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.DayOfWeek;
import java.time.LocalTime;

/**
 * Creneau : Représente une séance récurrente dans l'emploi du temps fixe.
 * Ex: Tous les Lundis à 10h.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Creneau {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private DayOfWeek jour; // LUNDI, MARDI...

    private LocalTime heureDebut;
    private LocalTime heureFin;

    @Enumerated(EnumType.STRING)
    private TypeSeance typeSeance; // CM, TD, TP

    // IDs de référence (Microservices)
    private Long salleId; // Infrastructure
    private Long classeId; // Parametres (Pour qui ?)
    private Long groupeId; // Parametres (Optionnel, si TD/TP)
    private Long enseignantId; // Enseignants (Qui ?)
    private Long repartitionId; // Gestion Pedagogique (Quel cours ?)
    private Long semestreId; // Parametres (Validité temporelle)

    // Métadonnées
    private String description;
}
