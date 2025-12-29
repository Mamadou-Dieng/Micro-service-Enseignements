package com.uasz.planification.model;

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
public class Enseignement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long classeId; // Ref vers Service-Parametres
    private Long ecId; // Ref vers Service-Parametres
    private Long groupeId;
    private Integer progression; // Progression globale de cet enseignement (0-100) // Ref vers
                                 // Service-Parametres

    @com.fasterxml.jackson.annotation.JsonProperty("classe")
    public void setClasse(java.util.Map<String, Object> classe) {
        if (classe != null && classe.get("id") != null) {
            this.classeId = ((Number) classe.get("id")).longValue();
        }
    }

    @com.fasterxml.jackson.annotation.JsonProperty("ec")
    public void setEc(java.util.Map<String, Object> ec) {
        if (ec != null && ec.get("id") != null) {
            this.ecId = ((Number) ec.get("id")).longValue();
        }
    }

    @com.fasterxml.jackson.annotation.JsonProperty("groupe")
    public void setGroupe(java.util.Map<String, Object> groupe) {
        if (groupe != null && groupe.get("id") != null) {
            this.groupeId = ((Number) groupe.get("id")).longValue();
        }
    }

}
