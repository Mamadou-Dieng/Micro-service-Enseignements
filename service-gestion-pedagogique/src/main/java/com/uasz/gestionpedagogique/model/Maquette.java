package com.uasz.gestionpedagogique.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import com.uasz.gestionpedagogique.enums.StatutMaquette;
import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Maquette {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nom;

    @Enumerated(EnumType.STRING)
    private StatutMaquette statut = StatutMaquette.EN_COURS;

    private Long formationId; // Ref vers Service-Parametres

    @ElementCollection
    private List<Long> semestreIds = new ArrayList<>();

    @com.fasterxml.jackson.annotation.JsonProperty("formation")
    public void setFormation(java.util.Map<String, Object> formation) {
        if (formation != null && formation.get("id") != null) {
            this.formationId = ((Number) formation.get("id")).longValue();
        }
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass())
            return false;
        Maquette maquette = (Maquette) o;
        return Objects.equals(id, maquette.id) &&
                Objects.equals(nom, maquette.nom) &&
                Objects.equals(formationId, maquette.formationId) &&
                Objects.equals(semestreIds, maquette.semestreIds);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, nom, formationId, semestreIds);
    }

    @Override
    public String toString() {
        return "Maquette{" +
                "id=" + id +
                ", nom='" + nom + '\'' +
                ", formationId=" + formationId +
                ", semestreIds=" + semestreIds +
                '}';
    }
}
