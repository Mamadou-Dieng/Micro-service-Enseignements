package com.uasz.gestionpedagogique.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Repartition {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long enseignementId; // Ref vers Service-Planification-Suivi
    private Long enseignantId; // Ref vers Service-Enseignants

    @Enumerated(EnumType.STRING)
    private com.uasz.gestionpedagogique.enums.TypeEnseignement type;

}