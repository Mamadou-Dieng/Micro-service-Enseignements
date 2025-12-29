package com.uasz.parametres.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.ToString;
import lombok.EqualsAndHashCode;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Ec {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String code;
    private String libelle;
    private String description;

    @ManyToOne
    @JsonIgnoreProperties("ecs")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Ue ue;

    @Min(0)
    private Double vhcm;
    @Min(0)
    private Double vhtd;
    @Min(0)
    private Double vhtp;
    @Min(0)
    private Double tpe;
    @Min(0)
    private Double ects;
    private Double coefficient;

    @Transient
    @JsonIgnore
    public Double getVolumeHoraireTotal() {
        double total = 0.0;
        if (vhcm != null)
            total += vhcm;
        if (vhtd != null)
            total += vhtd;
        if (vhtp != null)
            total += vhtp;
        if (tpe != null)
            total += tpe;
        return total;
    }

    @Transient
    @JsonIgnore
    public Double getCmTdTpTotal() {
        double total = 0.0;
        if (vhcm != null)
            total += vhcm;
        if (vhtd != null)
            total += vhtd;
        if (vhtp != null)
            total += vhtp;
        return total;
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

    public String getNom() {
        return libelle;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Ue getUe() {
        return ue;
    }

    public void setUe(Ue ue) {
        this.ue = ue;
    }

    public Double getVhcm() {
        return vhcm;
    }

    public void setVhcm(Double vhcm) {
        this.vhcm = vhcm;
    }

    public Double getVhtd() {
        return vhtd;
    }

    public void setVhtd(Double vhtd) {
        this.vhtd = vhtd;
    }

    public Double getVhtp() {
        return vhtp;
    }

    public void setVhtp(Double vhtp) {
        this.vhtp = vhtp;
    }

    public Double getTpe() {
        return tpe;
    }

    public void setTpe(Double tpe) {
        this.tpe = tpe;
    }

    public Double getEcts() {
        return ects;
    }

    public void setEcts(Double ects) {
        this.ects = ects;
    }

    public Double getCoefficient() {
        return coefficient;
    }

    public void setCoefficient(Double coefficient) {
        this.coefficient = coefficient;
    }
}
