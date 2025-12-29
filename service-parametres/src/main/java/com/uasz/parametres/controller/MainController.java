package com.uasz.parametres.controller;

import com.uasz.parametres.model.*;
import com.uasz.parametres.service.*;
import com.uasz.parametres.util.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Paramètres", description = "API de gestion des paramètres académiques")
public class MainController {

    private final CycleService cycleService;
    private final NiveauService niveauService;
    private final FiliereService filiereService;
    private final FormationService formationService;
    private final ClasseService classeService;
    private final GroupeService groupeService;
    private final UeService ueService;
    private final EcService ecService;
    private final SemestreService semestreService;
    private final EtudiantService etudiantService;

    // --- CYCLES ---
    @GetMapping("/parametres/cycles")
    public List<Cycle> getAllCycles() {
        return cycleService.getAllCycles();
    }

    @PostMapping("/parametres/cycles")
    public ResponseEntity<Cycle> createCycle(@RequestBody Cycle cycle) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cycleService.createCycle(cycle));
    }

    @DeleteMapping("/parametres/cycles/{id}")
    public ResponseEntity<ApiResponse> deleteCycle(@PathVariable Long id) {
        cycleService.deleteCycle(id);
        return ResponseEntity.ok(new ApiResponse(true, "Cycle supprimé"));
    }

    // --- NIVEAUX ---
    @GetMapping("/parametres/niveaux")
    public List<Niveau> getAllNiveaux() {
        return niveauService.getAllNiveaux();
    }

    @PostMapping("/parametres/niveaux")
    public ResponseEntity<Niveau> createNiveau(@RequestBody Niveau niveau) {
        return ResponseEntity.status(HttpStatus.CREATED).body(niveauService.createNiveau(niveau));
    }

    @DeleteMapping("/parametres/niveaux/{id}")
    public ResponseEntity<ApiResponse> deleteNiveau(@PathVariable Long id) {
        niveauService.deleteNiveau(id);
        return ResponseEntity.ok(new ApiResponse(true, "Niveau supprimé"));
    }

    // --- FILIERES ---
    @GetMapping("/parametres/filieres")
    public List<Filiere> getAllFilieres() {
        return filiereService.getAllFilieres();
    }

    @PostMapping("/parametres/filieres")
    public ResponseEntity<Filiere> createFiliere(@RequestBody Filiere filiere) {
        return ResponseEntity.status(HttpStatus.CREATED).body(filiereService.createFiliere(filiere));
    }

    @DeleteMapping("/parametres/filieres/{id}")
    public ResponseEntity<ApiResponse> deleteFiliere(@PathVariable Long id) {
        filiereService.deleteFiliere(id);
        return ResponseEntity.ok(new ApiResponse(true, "Filière supprimée"));
    }

    // --- FORMATIONS ---
    @GetMapping("/parametres/formations")
    public List<Formation> getAllFormations() {
        return formationService.getAllFormations();
    }

    @PostMapping("/parametres/formations")
    public ResponseEntity<Formation> createFormation(@RequestBody Formation formation) {
        return ResponseEntity.status(HttpStatus.CREATED).body(formationService.createFormation(formation));
    }

    @PutMapping("/parametres/formations/{id}")
    public ResponseEntity<Formation> updateFormation(@PathVariable Long id, @RequestBody Formation formation) {
        return ResponseEntity.ok(formationService.updateFormation(id, formation));
    }

    @DeleteMapping("/parametres/formations/{id}")
    public ResponseEntity<ApiResponse> deleteFormation(@PathVariable Long id) {
        formationService.deleteFormation(id);
        return ResponseEntity.ok(new ApiResponse(true, "Formation supprimée"));
    }

    // --- CLASSES ---
    @GetMapping("/parametres/classes")
    public List<Classe> getAllClasses() {
        return classeService.getAllClasses();
    }

    @GetMapping("/parametres/classes/recherche")
    public List<Classe> rechercheClasses(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long formationId,
            @RequestParam(required = false) Long niveauId,
            @RequestParam(required = false) Long semestreId) {
        return classeService.searchByCriteria(q, formationId, niveauId, semestreId);
    }

    @PostMapping("/parametres/classes")
    public ResponseEntity<Classe> createClasse(@RequestBody Classe classe,
            @RequestParam(defaultValue = "0") int nbGroupes) {
        return ResponseEntity.status(HttpStatus.CREATED).body(classeService.createClasse(classe, nbGroupes));
    }

    @PutMapping("/parametres/classes/{id}")
    public ResponseEntity<Classe> updateClasse(@PathVariable Long id, @RequestBody Classe classe,
            @RequestParam(defaultValue = "0") int nbGroupes) {
        return ResponseEntity.ok(classeService.updateClasse(id, classe, nbGroupes));
    }

    @DeleteMapping("/parametres/classes/{id}")
    public ResponseEntity<ApiResponse> deleteClasse(@PathVariable Long id) {
        classeService.deleteClasse(id);
        return ResponseEntity.ok(new ApiResponse(true, "Classe supprimée"));
    }

    @GetMapping("/parametres/classes/{classeId}/groupes")
    public List<Groupe> getGroupesByClasse(@PathVariable Long classeId) {
        return groupeService.getGroupesByClasse(classeId);
    }

    @GetMapping("/parametres/classes/{id}/semestres")
    public List<Semestre> getSemestresByClasse(@PathVariable Long id) {
        return semestreService.getSemestresByClasse(id);
    }

    // --- GROUPES ---
    @GetMapping("/parametres/groupes")
    public List<Groupe> getAllGroupes() {
        return groupeService.getAllGroupes();
    }

    @PostMapping("/parametres/groupes")
    public ResponseEntity<Groupe> createGroupe(@RequestBody Groupe groupe) {
        return ResponseEntity.status(HttpStatus.CREATED).body(groupeService.createGroupe(groupe));
    }

    @DeleteMapping("/parametres/groupes/{id}")
    public ResponseEntity<ApiResponse> deleteGroupe(@PathVariable Long id) {
        groupeService.deleteGroupe(id);
        return ResponseEntity.ok(new ApiResponse(true, "Groupe supprimé"));
    }

    // --- UE ---
    @GetMapping("/parametres/ues")
    public List<Ue> getAllUes() {
        return ueService.getAllUes();
    }

    @PostMapping("/parametres/ues")
    public ResponseEntity<Ue> createUe(@RequestBody Ue ue) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ueService.createUe(ue));
    }

    @PutMapping("/parametres/ues/{id}")
    public ResponseEntity<Ue> updateUe(@PathVariable Long id, @RequestBody Ue ue) {
        return ResponseEntity.ok(ueService.updateUe(id, ue));
    }

    @DeleteMapping("/parametres/ues/{id}")
    public ResponseEntity<ApiResponse> deleteUe(@PathVariable Long id) {
        ueService.deleteUe(id);
        return ResponseEntity.ok(new ApiResponse(true, "UE supprimée"));
    }

    @GetMapping("/parametres/ues/maquette/{maquetteId}")
    public List<Ue> getUesByMaquette(@PathVariable Long maquetteId) {
        return ueService.getUesByMaquetteId(maquetteId);
    }

    // --- EC ---
    @GetMapping("/parametres/ecs")
    public List<Ec> getAllEcs() {
        return ecService.getAllEcs();
    }

    @GetMapping("/parametres/ecs/recherche")
    public List<Ec> rechercheECs(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long semesterId) {
        return ecService.searchByCriteria(q, semesterId);
    }

    @PostMapping("/parametres/ecs")
    public ResponseEntity<Ec> createEc(@RequestBody Ec ec) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ecService.createEc(ec));
    }

    @PutMapping("/parametres/ecs/{id}")
    public ResponseEntity<Ec> updateEc(@PathVariable Long id, @RequestBody Ec ec) {
        return ResponseEntity.ok(ecService.updateEc(id, ec));
    }

    @DeleteMapping("/parametres/ecs/{id}")
    public ResponseEntity<ApiResponse> deleteEc(@PathVariable Long id) {
        ecService.deleteEc(id);
        return ResponseEntity.ok(new ApiResponse(true, "EC supprimée"));
    }

    // --- SEMESTRES ---
    @GetMapping("/parametres/semestres")
    public List<Semestre> getAllSemestres() {
        return semestreService.getAllSemestres();
    }

    @PostMapping("/parametres/semestres")
    public ResponseEntity<Semestre> createSemestre(@RequestBody Semestre semestre) {
        return ResponseEntity.status(HttpStatus.CREATED).body(semestreService.createSemestre(semestre));
    }

    @DeleteMapping("/parametres/semestres/{id}")
    public ResponseEntity<ApiResponse> deleteSemestre(@PathVariable Long id) {
        semestreService.deleteSemestre(id);
        return ResponseEntity.ok(new ApiResponse(true, "Semestre supprimé"));
    }

    @PutMapping("/parametres/semestres/{id}")
    public ResponseEntity<Semestre> updateSemestre(@PathVariable Long id, @RequestBody Semestre semestre) {
        return ResponseEntity.ok(semestreService.updateSemestre(id, semestre));
    }

    @PutMapping("/parametres/semestres/{semestreId}/associer-maquette/{maquetteId}")
    public ResponseEntity<Semestre> associerMaquette(@PathVariable Long semestreId, @PathVariable Long maquetteId) {
        return ResponseEntity.ok(semestreService.associerMaquette(semestreId, maquetteId));
    }

    @PutMapping("/parametres/semestres/{semestreId}/dissocier-maquette")
    public ResponseEntity<Semestre> dissocierMaquette(@PathVariable Long semestreId) {
        return ResponseEntity.ok(semestreService.dissocierMaquette(semestreId));
    }

    @GetMapping("/parametres/semestres/maquette/{maquetteId}")
    public List<Semestre> getSemestresByMaquette(@PathVariable Long maquetteId) {
        return semestreService.getSemestresByMaquetteId(maquetteId);
    }

    @GetMapping("/parametres/semestres/formation/{formationId}")
    public List<Semestre> getSemestresByFormation(@PathVariable Long formationId) {
        return semestreService.getSemestresByFormationId(formationId);
    }

    // --- ETUDIANTS ---
    @GetMapping("/parametres/etudiants")
    public List<Etudiant> getAllEtudiants() {
        return etudiantService.getAllEtudiants();
    }

    @GetMapping("/parametres/etudiants/user/{userId}")
    public ResponseEntity<Etudiant> getEtudiantByUserId(@PathVariable Long userId) {
        return etudiantService.getEtudiantByUtilisateurId(userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/parametres/etudiants")
    public ResponseEntity<Etudiant> createEtudiant(@RequestBody Etudiant etudiant) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.createEtudiant(etudiant));
    }

    @DeleteMapping("/parametres/etudiants/{id}")
    public ResponseEntity<ApiResponse> deleteEtudiant(@PathVariable Long id) {
        etudiantService.deleteEtudiant(id);
        return ResponseEntity.ok(new ApiResponse(true, "Etudiant supprimé"));
    }

    @PutMapping("/parametres/etudiants/{id}")
    public ResponseEntity<Etudiant> updateEtudiant(@PathVariable Long id, @RequestBody Etudiant etudiant) {
        return ResponseEntity.ok(etudiantService.updateEtudiant(id, etudiant));
    }

    // --- STATISTIQUES ---
    @GetMapping("/parametres/stats/count")
    public java.util.Map<String, Long> getStatsCount() {
        java.util.Map<String, Long> stats = new java.util.HashMap<>();
        stats.put("cycles", (long) cycleService.getAllCycles().size());
        stats.put("niveaux", (long) niveauService.getAllNiveaux().size());
        stats.put("filieres", (long) filiereService.getAllFilieres().size());
        stats.put("formations", (long) formationService.getAllFormations().size());
        stats.put("classes", (long) classeService.getAllClasses().size());
        stats.put("groupes", (long) groupeService.getAllGroupes().size());
        stats.put("ues", (long) ueService.getAllUes().size());
        stats.put("ecs", (long) ecService.getAllEcs().size());
        stats.put("semestres", (long) semestreService.getAllSemestres().size());
        stats.put("etudiants", (long) etudiantService.getAllEtudiants().size());
        return stats;
    }
}
