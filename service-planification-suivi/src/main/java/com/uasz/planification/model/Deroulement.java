package com.uasz.planification.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Deroulement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private LocalDateTime dateFin;

    @OneToOne
    @JoinColumn(name = "seance_id")
    @JsonIgnore
    private Seance seance; // Dépend de Seance.java

    private String remarques;
    private int nombreAbsents;
    private String contenuTraite;
    private Integer progression; // Progression appliquée lors de ce déroulement

}