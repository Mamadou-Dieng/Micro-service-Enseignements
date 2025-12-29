package com.uasz.parametres.model;

import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.ToString;
import lombok.EqualsAndHashCode;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.uasz.parametres.enums.TypePlanning;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Classe {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String nom; // Changé de numero à nom pour plus de clarté
    private int annee; // Nouvelle propriété
    private int effectif;

    @Enumerated(EnumType.STRING)
    private TypePlanning typePlanning = TypePlanning.HEBDOMADAIRE;

    @ManyToOne
    @JsonIgnore
    private Formation formation;

    @ManyToMany
    @JoinTable(name = "classe_semestres", joinColumns = @JoinColumn(name = "classe_id"), inverseJoinColumns = @JoinColumn(name = "semestre_id"))
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnore
    private List<Semestre> semestres = new ArrayList<>();

    @OneToMany(mappedBy = "classe", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonIgnoreProperties("classe")
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Groupe> groupes = new ArrayList<>();

    // Champ transient pour exposer le nombre de groupes dans le JSON
    @Transient
    @JsonIgnore
    private Integer nombreGroupes;

    /**
     * Méthode appelée automatiquement après le chargement de l'entité depuis la
     * base de données.
     * Calcule le nombre de groupes associés à cette classe.
     */
    @PostLoad
    private void calculateNombreGroupes() {
        this.nombreGroupes = (groupes != null) ? groupes.size() : 0;
    }

    @JsonIgnore
    public Integer getNombreGroupes() {
        if (nombreGroupes == null && groupes != null) {
            nombreGroupes = groupes.size();
        }
        return nombreGroupes;
    }

    // enseignements removed (Microservice split)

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

    public int getAnnee() {
        return annee;
    }

    public void setAnnee(int annee) {
        this.annee = annee;
    }

    public int getEffectif() {
        return effectif;
    }

    public void setEffectif(int effectif) {
        this.effectif = effectif;
    }

    public TypePlanning getTypePlanning() {
        return typePlanning;
    }

    public void setTypePlanning(TypePlanning typePlanning) {
        this.typePlanning = typePlanning;
    }

    public Formation getFormation() {
        return formation;
    }

    public void setFormation(Formation formation) {
        this.formation = formation;
    }

    public List<Semestre> getSemestres() {
        return semestres;
    }

    public void setSemestres(List<Semestre> semestres) {
        this.semestres = semestres;
    }

    public List<Groupe> getGroupes() {
        return groupes;
    }

    public void setGroupes(List<Groupe> groupes) {
        this.groupes = groupes;
    }
}