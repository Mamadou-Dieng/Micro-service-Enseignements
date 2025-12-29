package com.uasz.parametres.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Ue {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String code;
    private String libelle;
    private String description;

    @OneToMany(mappedBy = "ue", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("ue")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Ec> ecs = new ArrayList<>();

    @ManyToOne
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Semestre semestre;

    @ManyToOne
    private Formation formation;

    private Long maquetteId;

    @Transient
    @JsonIgnore
    public Double getTotalCredits() {
        if (ecs == null)
            return 0.0;
        return ecs.stream().mapToDouble(ec -> ec != null && ec.getEcts() != null ? ec.getEcts() : 0.0).sum();
    }

    @Transient
    @JsonIgnore
    public Double getTotalCoefficients() {
        if (ecs == null)
            return 0.0;
        return ecs.stream().mapToDouble(ec -> ec != null && ec.getCoefficient() != null ? ec.getCoefficient() : 0.0)
                .sum();
    }

    @Transient
    @JsonIgnore
    public Double getTotalHeures() {
        if (ecs == null)
            return 0.0;
        return ecs.stream()
                .filter(Objects::nonNull)
                .mapToDouble(Ec::getVolumeHoraireTotal)
                .sum();
    }

    @Transient
    @JsonIgnore
    public Double getTotalVhcm() {
        if (ecs == null)
            return 0.0;
        return ecs.stream().filter(Objects::nonNull)
                .mapToDouble(ec -> ec.getVhcm() != null ? ec.getVhcm() : 0.0).sum();
    }

    @Transient
    @JsonIgnore
    public Double getTotalVhtd() {
        if (ecs == null)
            return 0.0;
        return ecs.stream().filter(Objects::nonNull)
                .mapToDouble(ec -> ec.getVhtd() != null ? ec.getVhtd() : 0.0).sum();
    }

    @Transient
    @JsonIgnore
    public Double getTotalVhtp() {
        if (ecs == null)
            return 0.0;
        return ecs.stream().filter(Objects::nonNull)
                .mapToDouble(ec -> ec.getVhtp() != null ? ec.getVhtp() : 0.0).sum();
    }

    @Transient
    @JsonIgnore
    public Double getTotalTpe() {
        if (ecs == null)
            return 0.0;
        return ecs.stream().filter(Objects::nonNull)
                .mapToDouble(ec -> ec.getTpe() != null ? ec.getTpe() : 0.0).sum();
    }

    @Transient
    @JsonIgnore
    public Double getTotalCmTdTp() {
        if (ecs == null)
            return 0.0;
        return ecs.stream().filter(Objects::nonNull)
                .mapToDouble(Ec::getCmTdTpTotal).sum();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getLibelle() {
        return libelle;
    }

    public void setLibelle(String libelle) {
        this.libelle = libelle;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<Ec> getEcs() {
        return ecs;
    }

    public void setEcs(List<Ec> ecs) {
        this.ecs = ecs;
    }

    public Semestre getSemestre() {
        return semestre;
    }

    public void setSemestre(Semestre semestre) {
        this.semestre = semestre;
    }

    public Formation getFormation() {
        return formation;
    }

    public void setFormation(Formation formation) {
        this.formation = formation;
    }

    public Long getMaquetteId() {
        return maquetteId;
    }

    public void setMaquetteId(Long maquetteId) {
        this.maquetteId = maquetteId;
    }
}
