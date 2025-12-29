package com.uasz.gestionpedagogique.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long destinataireId; // Ref vers User ID (ou Enseignant ID si on simplifie)

    @Column(length = 1000)
    private String message;

    private LocalDateTime date = LocalDateTime.now();
    private boolean lu = false;

    private String type; // CHOIX_SOUMIS, DECISION_PRISE, etc.
}
