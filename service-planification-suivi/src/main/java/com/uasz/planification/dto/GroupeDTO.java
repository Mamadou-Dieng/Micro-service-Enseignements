package com.uasz.planification.dto;

import lombok.Data;

@Data
public class GroupeDTO {
    private Long id;
    private String nom;
    private Long classeId; // This is what we need!
}
