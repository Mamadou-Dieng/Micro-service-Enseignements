package com.uasz.planification.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.Duration;
import com.uasz.planification.enums.TypeSeance;

/**
 * Séance : Représente une session de cours planifiée.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Seance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate date;
    private Integer jourSemaine; // 1 = Lundi, 2 = Mardi, ..., 7 = Dimanche (pour planning FIXE)
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private Long dureeEffective;
    private String contenu;
    private boolean presence;
    private boolean estFaite;
    private String contenuTraite;
    private Integer progression; // Progression globale du cours après cette séance (0-100)

    @Enumerated(EnumType.STRING)
    private TypeSeance typeSeance; // CM, TD, TP

    // Relations ManyToOne (IDs - Microservice Pattern)
    private Long repartitionId; // Ref vers Service-Gestion-Pedagogique
    private Long salleId; // Ref vers Service-Infrastructure
    private Long enseignementId; // Ref vers Local Enseignement
    private Long semestreId; // Ref vers Service-Parametres (Lien direct obligatoire)

    @ManyToOne
    @JsonIgnore
    private Emploi emploi; // Local

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "deroulement_id")
    private Deroulement deroulement; // Local

    // NOUVELLES RELATIONS pour la logique CM/TD (IDs)
    private Long classeId; // Ref vers Service-Parametres
    private Long groupeId; // Ref vers Service-Parametres
    private Long enseignantId; // Ref vers Service-Enseignants (Dénormalisation)

    // --- Logique métier JPA & Durée ---
    @PrePersist
    @PreUpdate
    public void calculerDuree() {
        if (heureDebut != null && heureFin != null) {
            long diffMinutes = Duration.between(heureDebut, heureFin).toMinutes();

            // Gérer le cas où l'heure de fin est avant l'heure de début
            if (diffMinutes < 0) {
                diffMinutes += (24 * 60);
            }
            this.dureeEffective = diffMinutes;
        } else {
            this.dureeEffective = 0L;
        }
    }

    // Formatage de la durée pour la vue
    public String getFormattedDuree() {
        if (this.dureeEffective == null || this.dureeEffective <= 0) {
            return "0 min";
        }
        long totalMinutes = this.dureeEffective;
        long hours = totalMinutes / 60;
        long minutes = totalMinutes % 60;

        if (hours > 0) {
            return String.format("%dh %02dmin", hours, minutes);
        } else {
            return String.format("%02dmin", minutes);
        }
    }
}
