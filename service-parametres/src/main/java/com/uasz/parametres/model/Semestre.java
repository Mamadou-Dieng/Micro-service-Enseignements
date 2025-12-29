package com.uasz.parametres.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Semestre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)

    private Long id;

    private String nom; // S1, S2, etc.

    private String libelle; // Semestre 1, Semestre 2

    private Integer numero; // 1, 2, 3, 4, 5, 6
    @ManyToOne
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnoreProperties("semestres")
    private Formation formation;

    @ManyToOne
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnoreProperties("semestres")
    private Niveau niveau;
    private Long maquetteId; // ID reference to Service-Gestion-Pedagogique

    @OneToMany(mappedBy = "semestre", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Ue> ues = new ArrayList<>();

    @JsonIgnore
    public Double getTotalCredits() {
        if (ues == null)
            return 0.0;
        return ues.stream().filter(Objects::nonNull).mapToDouble(Ue::getTotalCredits).sum();
    }

    @JsonIgnore
    public double getTotalHeures() {
        if (ues == null)
            return 0.0;
        return ues.stream().filter(Objects::nonNull).mapToDouble(Ue::getTotalHeures).sum();
    }

    @JsonIgnore
    public double getTotalCoefficients() {
        if (ues == null)
            return 0.0;
        return ues.stream().filter(Objects::nonNull).mapToDouble(Ue::getTotalCoefficients).sum();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getLibelle() {
        return libelle;
    }

    public void setLibelle(String libelle) {
        this.libelle = libelle;
    }

    public Integer getNumero() {
        return numero;
    }

    public void setNumero(Integer numero) {
        this.numero = numero;
    }

    public Formation getFormation() {
        return formation;
    }

    public void setFormation(Formation formation) {
        this.formation = formation;
    }

    public Niveau getNiveau() {
        return niveau;
    }

    public void setNiveau(Niveau niveau) {
        this.niveau = niveau;
    }
}