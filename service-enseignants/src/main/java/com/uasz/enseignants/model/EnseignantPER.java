package com.uasz.enseignants.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDate;

@Entity
@DiscriminatorValue("PER")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class EnseignantPER extends Enseignant {

    // Champs spécifiques aux Personnel Enseignant-Rechercheur
    private String numeroRecrutement;

    private LocalDate dateRecrutement;

    @Override
    public String getTypeEnseignant() {
        return "PER";
    }

    public String getNumeroRecrutement() {
        return numeroRecrutement;
    }

    public void setNumeroRecrutement(String numeroRecrutement) {
        this.numeroRecrutement = numeroRecrutement;
    }

    public LocalDate getDateRecrutement() {
        return dateRecrutement;
    }

    public void setDateRecrutement(LocalDate dateRecrutement) {
        this.dateRecrutement = dateRecrutement;
    }
}
