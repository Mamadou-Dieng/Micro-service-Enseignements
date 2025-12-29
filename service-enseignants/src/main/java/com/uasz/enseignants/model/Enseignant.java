package com.uasz.enseignants.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import com.uasz.enseignants.enums.Grade;
import com.uasz.enseignants.enums.Sexe;
import java.time.Instant;

@Entity
@Table(name = "enseignants")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "type_enseignant", discriminatorType = DiscriminatorType.STRING)
@Data
@NoArgsConstructor
@AllArgsConstructor
public abstract class Enseignant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String matricule;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    @Enumerated(EnumType.STRING)
    private Grade grade;

    private String telephone;

    private String lieuNaissance;

    @Column(unique = true)
    private String emailProfessionnel;

    @Enumerated(EnumType.STRING)
    private Sexe sexe;

    @Column(nullable = false)
    private boolean estActif = true;

    @Column(nullable = false)
    private boolean estArchive = false;

    private String specialite;

    // Référence vers service-parametres (via Feign)
    private Long niveauId;

    // Référence vers auth-service (via Feign)
    private Long utilisateurId;

    public String getMatricule() {
        return matricule;
    }

    public void setMatricule(String matricule) {
        this.matricule = matricule;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getPrenom() {
        return prenom;
    }

    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    public String getEmailProfessionnel() {
        return emailProfessionnel;
    }

    public void setEmailProfessionnel(String emailProfessionnel) {
        this.emailProfessionnel = emailProfessionnel;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUtilisateurId() {
        return utilisateurId;
    }

    public void setUtilisateurId(Long utilisateurId) {
        this.utilisateurId = utilisateurId;
    }

    @Column(nullable = false)
    private Instant dateCreation = Instant.now();

    public Grade getGrade() {
        return grade;
    }

    public void setGrade(Grade grade) {
        this.grade = grade;
    }

    public Sexe getSexe() {
        return sexe;
    }

    public void setSexe(Sexe sexe) {
        this.sexe = sexe;
    }

    public String getTelephone() {
        return telephone;
    }

    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }

    public String getLieuNaissance() {
        return lieuNaissance;
    }

    public void setLieuNaissance(String lieuNaissance) {
        this.lieuNaissance = lieuNaissance;
    }

    public String getSpecialite() {
        return specialite;
    }

    public void setSpecialite(String specialite) {
        this.specialite = specialite;
    }

    public Long getNiveauId() {
        return niveauId;
    }

    public void setNiveauId(Long niveauId) {
        this.niveauId = niveauId;
    }

    public void setEstActif(boolean estActif) {
        this.estActif = estActif;
    }

    public boolean isEstActif() {
        return estActif;
    }

    public void setEstArchive(boolean estArchive) {
        this.estArchive = estArchive;
    }

    public boolean isEstArchive() {
        return estArchive;
    }

    public Instant getDateCreation() {
        return dateCreation;
    }

    public void setDateCreation(Instant dateCreation) {
        this.dateCreation = dateCreation;
    }

    /**
     * Méthode abstraite pour obtenir le type d'enseignant
     * 
     * @return "PER" ou "VACATAIRE"
     */
    public abstract String getTypeEnseignant();
}
