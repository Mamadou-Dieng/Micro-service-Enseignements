package com.uasz.gestionpedagogique.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDTO {
    private Long destinataireId; // -1 for ADMIN/CHEF broadcast if implicit
    private String type; // WARNING, INFO...
    private String titre;
    private String message;
    private String lien;
}
