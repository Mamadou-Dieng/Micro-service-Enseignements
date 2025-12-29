package com.uasz.gestionpedagogique.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import jakarta.persistence.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class ChoixUe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long ueId; // Ref vers Service-Parametres

    private Long etudiantId; // Ref vers Auth-Service / Service-Etudiant ?

    private java.time.LocalDateTime dateChoix;

    // Autres champs
}
