package com.uasz.enseignants.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@DiscriminatorValue("VACATAIRE")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class EnseignantVacataire extends Enseignant {

    // Champs spécifiques aux Vacataires
    private Double tauxHoraire;

    private Double heuresMax; // Sert de compteur d'heures assignées

    @Override
    public String getTypeEnseignant() {
        return "VACATAIRE";
    }

    public Double getTauxHoraire() {
        return tauxHoraire;
    }

    public void setTauxHoraire(Double tauxHoraire) {
        this.tauxHoraire = tauxHoraire;
    }

    public Double getHeuresMax() {
        return heuresMax;
    }

    public void setHeuresMax(Double heuresMax) {
        this.heuresMax = heuresMax;
    }
}
