package com.uasz.enseignants.controller;

import com.uasz.enseignants.model.*;
import com.uasz.enseignants.service.EnseignantService;
import com.uasz.enseignants.enums.Grade;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enseignants")
@RequiredArgsConstructor
@Tag(name = "Enseignants", description = "API de gestion des enseignants (PER et Vacataires)")
public class EnseignantController {

    private final EnseignantService enseignantService;

    // ========== Endpoints Généraux ==========

    @GetMapping
    @Operation(summary = "Récupérer tous les enseignants")
    public ResponseEntity<List<Enseignant>> getAllEnseignants() {
        return ResponseEntity.ok(enseignantService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un enseignant par ID")
    public ResponseEntity<Enseignant> getEnseignantById(@PathVariable Long id) {
        return enseignantService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/matricule/{matricule}")
    @Operation(summary = "Récupérer un enseignant par matricule")
    public ResponseEntity<Enseignant> getByMatricule(@PathVariable String matricule) {
        return enseignantService.findByMatricule(matricule)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/email/{email}")
    @Operation(summary = "Récupérer un enseignant par email")
    public ResponseEntity<Enseignant> getByEmail(@PathVariable String email) {
        return enseignantService.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Récupérer un enseignant par ID utilisateur")
    public ResponseEntity<Enseignant> getByUtilisateurId(@PathVariable Long userId) {
        return enseignantService.findByUtilisateurId(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/actifs")
    @Operation(summary = "Récupérer tous les enseignants actifs")
    public ResponseEntity<List<Enseignant>> getActifs() {
        return ResponseEntity.ok(enseignantService.findActifs());
    }

    @GetMapping("/non-archives")
    @Operation(summary = "Récupérer tous les enseignants non archivés")
    public ResponseEntity<List<Enseignant>> getNonArchives() {
        return ResponseEntity.ok(enseignantService.findNonArchives());
    }

    @GetMapping("/grade/{grade}")
    @Operation(summary = "Récupérer les enseignants par grade")
    public ResponseEntity<List<Enseignant>> getByGrade(@PathVariable Grade grade) {
        return ResponseEntity.ok(enseignantService.findByGrade(grade));
    }

    @GetMapping("/niveau/{niveauId}")
    @Operation(summary = "Récupérer les enseignants par niveau")
    public ResponseEntity<List<Enseignant>> getByNiveauId(@PathVariable Long niveauId) {
        return ResponseEntity.ok(enseignantService.findByNiveauId(niveauId));
    }

    @GetMapping("/recherche")
    @Operation(summary = "Rechercher des enseignants par critères")
    public ResponseEntity<List<Enseignant>> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Grade grade,
            @RequestParam(required = false) String specialite,
            @RequestParam(required = false) Boolean estActif,
            @RequestParam(defaultValue = "false") boolean archive) {
        return ResponseEntity.ok(enseignantService.searchByCriteria(q, grade, specialite, estActif, archive));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un enseignant")
    public ResponseEntity<Void> deleteEnseignant(@PathVariable Long id) {
        enseignantService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ========== Endpoints PER ==========

    @GetMapping("/per")
    @Operation(summary = "Récupérer tous les enseignants PER")
    public ResponseEntity<List<EnseignantPER>> getAllPER() {
        return ResponseEntity.ok(enseignantService.findAllPER());
    }

    @GetMapping("/per/{id}")
    @Operation(summary = "Récupérer un PER par ID")
    public ResponseEntity<EnseignantPER> getPERById(@PathVariable Long id) {
        return enseignantService.findPERById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/per")
    @Operation(summary = "Créer un nouvel enseignant PER")
    public ResponseEntity<EnseignantPER> createPER(@RequestBody EnseignantPER per) {
        EnseignantPER saved = enseignantService.savePER(per);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ========== Endpoints Vacataires ==========

    @GetMapping("/vacataires")
    @Operation(summary = "Récupérer tous les enseignants vacataires")
    public ResponseEntity<List<EnseignantVacataire>> getAllVacataires() {
        return ResponseEntity.ok(enseignantService.findAllVacataires());
    }

    @GetMapping("/vacataires/{id}")
    @Operation(summary = "Récupérer un vacataire par ID")
    public ResponseEntity<EnseignantVacataire> getVacataireById(@PathVariable Long id) {
        return enseignantService.findVacataireById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/vacataires")
    @Operation(summary = "Créer un nouvel enseignant vacataire")
    public ResponseEntity<EnseignantVacataire> createVacataire(@RequestBody EnseignantVacataire vacataire) {
        EnseignantVacataire saved = enseignantService.saveVacataire(vacataire);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/per/{id}")
    @Operation(summary = "Mettre à jour un enseignant PER")
    public ResponseEntity<EnseignantPER> updatePER(@PathVariable Long id, @RequestBody EnseignantPER per) {
        return enseignantService.findPERById(id)
                .map(existing -> {
                    existing.setNom(per.getNom());
                    existing.setPrenom(per.getPrenom());
                    existing.setEmailProfessionnel(per.getEmailProfessionnel());
                    existing.setSpecialite(per.getSpecialite());
                    existing.setGrade(per.getGrade());
                    existing.setSexe(per.getSexe());
                    existing.setTelephone(per.getTelephone());
                    existing.setLieuNaissance(per.getLieuNaissance());
                    existing.setNiveauId(per.getNiveauId());
                    existing.setDateRecrutement(per.getDateRecrutement());
                    existing.setNumeroRecrutement(per.getNumeroRecrutement());
                    return ResponseEntity.ok(enseignantService.savePER(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/vacataires/{id}")
    @Operation(summary = "Mettre à jour un enseignant vacataire")
    public ResponseEntity<EnseignantVacataire> updateVacataire(@PathVariable Long id,
            @RequestBody EnseignantVacataire vacataire) {
        return enseignantService.findVacataireById(id)
                .map(existing -> {
                    existing.setNom(vacataire.getNom());
                    existing.setPrenom(vacataire.getPrenom());
                    existing.setEmailProfessionnel(vacataire.getEmailProfessionnel());
                    existing.setSpecialite(vacataire.getSpecialite());
                    existing.setGrade(vacataire.getGrade());
                    existing.setSexe(vacataire.getSexe());
                    existing.setTelephone(vacataire.getTelephone());
                    existing.setLieuNaissance(vacataire.getLieuNaissance());
                    existing.setNiveauId(vacataire.getNiveauId());
                    existing.setTauxHoraire(vacataire.getTauxHoraire());
                    existing.setHeuresMax(vacataire.getHeuresMax());
                    return ResponseEntity.ok(enseignantService.saveVacataire(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/vacataires/{id}/ajouter-heures")
    @Operation(summary = "Incrémenter le compteur d'heures d'un vacataire")
    public ResponseEntity<Void> addHours(@PathVariable Long id, @RequestParam Double heures) {
        enseignantService.ajouterHeuresVacataire(id, heures);
        return ResponseEntity.ok().build();
    }

    // ========== Actions ==========

    @PutMapping("/{id}/archiver")
    @Operation(summary = "Archiver un enseignant")
    public ResponseEntity<Enseignant> archiver(@PathVariable Long id) {
        return ResponseEntity.ok(enseignantService.archiver(id));
    }

    @PutMapping("/{id}/desarchiver")
    @Operation(summary = "Désarchiver un enseignant")
    public ResponseEntity<Enseignant> desarchiver(@PathVariable Long id) {
        return ResponseEntity.ok(enseignantService.desarchiver(id));
    }

    @PutMapping("/{id}/toggle-actif")
    @Operation(summary = "Activer/Désactiver un enseignant")
    public ResponseEntity<Enseignant> toggleActif(@PathVariable Long id) {
        return ResponseEntity.ok(enseignantService.toggleActif(id));
    }
}
