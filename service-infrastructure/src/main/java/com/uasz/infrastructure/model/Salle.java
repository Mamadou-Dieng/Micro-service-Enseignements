package com.uasz.infrastructure.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(uniqueConstraints = { @UniqueConstraint(columnNames = { "batiment_id", "numero" }) })
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Salle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String numero;
    private int capacite;

    @ManyToOne // Relation de Salle vers Batiment
    @JoinColumn(name = "batiment_id") // Clé étrangère
    private Batiment batiment;

}