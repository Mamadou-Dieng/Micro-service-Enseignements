package com.uasz.gestionpedagogique.dto;

import lombok.Data;

@Data
public class EnseignantDTO {
    private Long id;
    private String nom;
    private String prenom;
    private String emailProfessionnel;
    private Long utilisateurId;
}
