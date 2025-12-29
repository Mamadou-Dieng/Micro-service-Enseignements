package com.uasz.planification.controller;

import com.uasz.planification.model.*;
import com.uasz.planification.enums.TypePlanning;
import com.uasz.planification.service.*;
import com.uasz.planification.util.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Planification", description = "API de planification et suivi des enseignements")
public class MainController {

    private final EmploiService emploiService;
    private final SeanceService seanceService;
    private final DeroulementService deroulementService;
    private final MainService mainService;

    // --- EMPLOIS DU TEMPS ---
    @GetMapping("/planification/emplois")
    public List<Emploi> getAllEmplois() {
        return emploiService.getAllEmplois();
    }

    @PostMapping("/planification/emplois/groupe")
    public ResponseEntity<Emploi> createEmploiGroupe(
            @RequestParam Long groupeId,
            @RequestParam String nom,
            @RequestParam(required = false) TypePlanning typePlanning,
            @RequestParam(required = false) Long semestreId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(emploiService.createEmploiGroupe(groupeId, nom, typePlanning, semestreId));
    }

    @PostMapping("/planification/emplois/enseignant")
    public ResponseEntity<Emploi> createEmploiEnseignant(
            @RequestParam Long enseignantId,
            @RequestParam String nom,
            @RequestParam(required = false) TypePlanning typePlanning,
            @RequestParam(required = false) Long semestreId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(emploiService.createEmploiEnseignant(enseignantId, nom, typePlanning, semestreId));
    }

    @GetMapping("/planification/emplois/groupe/{groupeId}/seances")
    public List<Seance> getSeancesForGroupe(
            @PathVariable Long groupeId,
            @RequestParam(required = false) Long classeId,
            @RequestParam(required = false) Long semestreId,
            @RequestParam(required = false) TypePlanning typePlanning) {
        return emploiService.getSeancesForGroupe(groupeId, classeId, semestreId, typePlanning);
    }

    @GetMapping("/planification/emplois/classe/{classeId}/seances")
    public ResponseEntity<?> getSeancesForClasse(
            @PathVariable Long classeId,
            @RequestParam(required = false) Long semestreId,
            @RequestParam(required = false) TypePlanning typePlanning) {
        try {
            List<Seance> seances = emploiService.getSeancesForClasse(classeId, semestreId, typePlanning);
            return ResponseEntity.ok(seances);
        } catch (Exception e) {
            e.printStackTrace(); // Force print to console
            System.err.println("❌ ERREUR getSeancesForClasse: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur: " + e.getMessage());
        }
    }

    @PutMapping("/planification/emplois/{id}")
    public ResponseEntity<Emploi> updateEmploi(@PathVariable Long id, @RequestBody Emploi emploi) {
        return ResponseEntity.ok(emploiService.updateEmploi(id, emploi));
    }

    @DeleteMapping("/planification/emplois/{id}")
    public ResponseEntity<ApiResponse> deleteEmploi(@PathVariable Long id) {
        emploiService.deleteEmploi(id);
        return ResponseEntity.ok(new ApiResponse(true, "Emploi du temps supprimé"));
    }

    // --- SEANCES ---
    @GetMapping("/planification/seances")
    public List<Seance> getAllSeances() {
        return seanceService.getAllSeances();
    }

    @PostMapping("/planification/seances")
    public ResponseEntity<Seance> createSeance(@RequestBody Seance seance) {
        return ResponseEntity.status(HttpStatus.CREATED).body(seanceService.saveSeance(seance));
    }

    @PutMapping("/planification/seances/{id}")
    public ResponseEntity<Seance> updateSeance(@PathVariable Long id, @RequestBody Seance seance) {
        seance.setId(id);
        return ResponseEntity.ok(seanceService.saveSeance(seance));
    }

    @GetMapping("/planification/seances/enseignant/{enseignantId}")
    public List<Seance> getSeancesByEnseignant(@PathVariable Long enseignantId) {
        return seanceService.getSeancesByEnseignant(enseignantId);
    }

    @DeleteMapping("/planification/seances/{id}")
    public ResponseEntity<ApiResponse> deleteSeance(@PathVariable Long id) {
        seanceService.deleteSeance(id);
        return ResponseEntity.ok(new ApiResponse(true, "Séance supprimée"));
    }

    @DeleteMapping("/planification/seances/groupe/{groupeId}")
    public ResponseEntity<ApiResponse> deleteSeancesByGroupe(@PathVariable Long groupeId) {
        seanceService.deleteSeancesByGroupe(groupeId);
        return ResponseEntity.ok(new ApiResponse(true, "Toutes les séances du groupe ont été supprimées"));
    }

    @PostMapping("/planification/seances/{id}/valider")
    public ResponseEntity<Seance> validerSeance(@PathVariable Long id, @RequestBody Deroulement deroulement) {
        return seanceService.getSeanceById(id).map(seance -> {
            seance.setEstFaite(true);
            seance.setContenuTraite(deroulement.getContenuTraite());
            seance.setProgression(deroulement.getProgression());

            deroulement.setSeance(seance);
            deroulement.setDateFin(java.time.LocalDateTime.now());
            deroulementService.saveDeroulement(deroulement);
            seance.setDeroulement(deroulement);

            Seance savedSeance = seanceService.saveSeance(seance);

            // Mise à jour de la progression globale de l'enseignement
            if (savedSeance.getEnseignementId() != null && deroulement.getProgression() != null) {
                try {
                    Enseignement ens = mainService.getAllEnseignements().stream()
                            .filter(e -> e.getId().equals(savedSeance.getEnseignementId()))
                            .findFirst().orElse(null);
                    if (ens != null) {
                        ens.setProgression(deroulement.getProgression());
                        mainService.updateEnseignement(ens.getId(), ens);
                    }
                } catch (Exception e) {
                    System.err.println("Erreur mise à jour progression enseignement: " + e.getMessage());
                }
            }

            return ResponseEntity.ok(savedSeance);
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- DEROULEMENTS ---
    @GetMapping("/planification/deroulements")
    public List<Deroulement> getAllDeroulements() {
        return deroulementService.getAllDeroulements();
    }

    // --- ENSEIGNEMENTS (MAPPING) ---
    @GetMapping("/planification/enseignements")
    public List<Enseignement> getAllEnseignements() {
        return mainService.getAllEnseignements();
    }

    @PostMapping("/planification/enseignements")
    public ResponseEntity<Enseignement> createEnseignement(@RequestBody Enseignement enseignement) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mainService.createEnseignement(enseignement));
    }

    @PutMapping("/planification/enseignements/{id}")
    public ResponseEntity<Enseignement> updateEnseignement(@PathVariable Long id,
            @RequestBody Enseignement enseignement) {
        return ResponseEntity.ok(mainService.updateEnseignement(id, enseignement));
    }

    @DeleteMapping("/planification/enseignements/{id}")
    public ResponseEntity<ApiResponse> deleteEnseignement(@PathVariable Long id) {
        mainService.deleteEnseignement(id);
        return ResponseEntity.ok(new ApiResponse(true, "Enseignement supprimé avec succès"));
    }

    // --- STATISTIQUES ---
    @GetMapping("/planification/stats/count")
    public java.util.Map<String, Long> getStatsCount() {
        java.util.Map<String, Long> stats = new java.util.HashMap<>();
        stats.put("emplois", (long) emploiService.getAllEmplois().size());
        stats.put("seances", (long) seanceService.getAllSeances().size());
        stats.put("deroulements", (long) deroulementService.getAllDeroulements().size());
        stats.put("enseignements", (long) mainService.getAllEnseignements().size());
        return stats;
    }

    @GetMapping("/planification/seances/prochaine/enseignant/{enseignantId}")
    public ResponseEntity<Seance> getProchaineSeance(@PathVariable Long enseignantId) {
        return seanceService.getSeancesByEnseignant(enseignantId).stream()
                .filter(s -> s.getDate() != null && s.getDate().isAfter(java.time.LocalDate.now().minusDays(1)))
                .filter(s -> s.getHeureDebut() != null)
                .sorted(java.util.Comparator.comparing(Seance::getDate).thenComparing(Seance::getHeureDebut))
                .findFirst()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @GetMapping("/planification/seances/count-by-salle/{salleId}")
    public long countSeancesBySalle(@PathVariable Long salleId) {
        return seanceService.countBySalleId(salleId);
    }

    @PutMapping("/planification/seances/auto-update-teacher")
    public ResponseEntity<ApiResponse> autoUpdateTeacher(
            @RequestParam Long ecId,
            @RequestParam String type,
            @RequestParam Long enseignantId) {
        mainService.updateTeacherForEcAndType(ecId, type, enseignantId);
        return ResponseEntity.ok(new ApiResponse(true, "Mise à jour automatique des séances effectuée"));
    }

    @GetMapping("/planification/enseignements/for-repartition")
    public List<Enseignement> getEnseignementsForRepartition(
            @RequestParam Long ecId,
            @RequestParam String type) {
        return mainService.getEnseignementsForRepartition(ecId, type);
    }
}
