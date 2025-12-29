package com.uasz.planification.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SeanceDTO {
    private Long id;
    private LocalDate date;
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private Long duree;
    private Integer jourSemaine;
    private String contenuTraite;
    private Integer progression;
    private Long semestreId;

    // Informations agrégées (provenant d'autres services)
    private String ecLibelle;
    private String ecCode;

    private String classeNom;
    private String groupeNom;

    private String salleNom;

    private String enseignantNom;
    private String typeSeance; // CM, TD, TP
}
