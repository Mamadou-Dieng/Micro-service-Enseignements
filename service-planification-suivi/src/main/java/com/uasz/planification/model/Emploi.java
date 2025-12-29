package com.uasz.planification.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import com.uasz.planification.enums.TypeEmploi;
import com.uasz.planification.enums.TypePlanning;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Emploi {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeEmploi typeEmploi;

    @Enumerated(EnumType.STRING)
    private TypePlanning typePlanning = TypePlanning.HEBDOMADAIRE;

    private Long groupeId; // Ref vers Service-Parametres
    private Long enseignantId; // Ref vers Service-Enseignants
    private Long semestreId; // Ref vers Service-Parametres (Cible un semestre spécifique)

    private LocalDate dateDebut;
    private LocalDate dateFin;

    @OneToMany(mappedBy = "emploi", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Seance> seances = new ArrayList<>();

    @PrePersist
    @PreUpdate
    private void validate() {
        if ((groupeId == null && enseignantId == null) ||
                (groupeId != null && enseignantId != null)) {
            throw new IllegalStateException(
                    "Un emploi doit avoir soit un groupe, soit un enseignant, mais pas les deux");
        }

        // Définir automatiquement le type selon l'entité associée
        if (groupeId != null) {
            typeEmploi = TypeEmploi.GROUPE;
        } else if (enseignantId != null) {
            typeEmploi = TypeEmploi.ENSEIGNANT;
        }
    }
}