package com.uasz.gestionpedagogique.controller;

import com.uasz.gestionpedagogique.model.*;
import com.uasz.gestionpedagogique.service.*;
import com.uasz.gestionpedagogique.util.ApiResponse;
import com.uasz.gestionpedagogique.enums.TypeEnseignement;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Gestion Pédagogique", description = "API de gestion des maquettes, vœux et répartitions")
public class MainController {

    private final MaquetteService maquetteService;
    private final VoeuService voeuService;
    private final RepartitionService repartitionService;

    // --- MAQUETTES ---
    @GetMapping("/pedagogie/maquettes")
    public List<Maquette> getAllMaquettes() {
        return maquetteService.getAllMaquettes();
    }

    @PostMapping("/pedagogie/maquettes")
    public ResponseEntity<Maquette> createMaquette(@RequestBody Maquette maquette) {
        return ResponseEntity.status(HttpStatus.CREATED).body(maquetteService.createMaquette(maquette));
    }

    @PutMapping("/pedagogie/maquettes/{id}")
    public ResponseEntity<Maquette> updateMaquette(@PathVariable Long id, @RequestBody Maquette maquette) {
        return ResponseEntity.ok(maquetteService.updateMaquette(id, maquette));
    }

    @PutMapping("/pedagogie/maquettes/{id}/valider")
    public ResponseEntity<ApiResponse> validerMaquette(@PathVariable Long id) {
        maquetteService.validerMaquette(id);
        return ResponseEntity.ok(new ApiResponse(true, "Maquette validée"));
    }

    @DeleteMapping("/pedagogie/maquettes/{id}")
    public ResponseEntity<ApiResponse> deleteMaquette(@PathVariable Long id) {
        maquetteService.deleteMaquette(id);
        return ResponseEntity.ok(new ApiResponse(true, "Maquette supprimée"));
    }

    @GetMapping("/pedagogie/maquettes/semestre/{semestreId}")
    public ResponseEntity<Maquette> getMaquetteBySemestre(@PathVariable Long semestreId) {
        return maquetteService.getMaquetteBySemestreId(semestreId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // --- VOEUX ---
    @GetMapping("/pedagogie/voeux")
    public List<Voeu> getAllVoeux() {
        return voeuService.getAllVoeux();
    }

    @PostMapping("/pedagogie/voeux")
    public ResponseEntity<ApiResponse> soumettreVoeux(
            @RequestParam Long enseignantId,
            @RequestParam Long ecId,
            @RequestParam List<TypeEnseignement> types,
            @RequestParam(required = false) String commentaire,
            @RequestParam(defaultValue = "false") boolean isAdminAction) {
        voeuService.soumettreVoeu(enseignantId, ecId, types, commentaire, isAdminAction);
        return ResponseEntity.status(HttpStatus.CREATED).body(new ApiResponse(true, "Vœux soumis avec succès"));
    }

    @PutMapping("/pedagogie/voeux/{id}/valider")
    public ResponseEntity<Voeu> validerVoeu(@PathVariable Long id) {
        return ResponseEntity.ok(voeuService.validerVoeu(id));
    }

    @PutMapping("/pedagogie/voeux/{id}/refuser")
    public ResponseEntity<Voeu> refuserVoeu(@PathVariable Long id) {
        return ResponseEntity.ok(voeuService.refuserVoeu(id));
    }

    @GetMapping("/pedagogie/voeux/enseignant/{enseignantId}")
    public List<Voeu> getVoeuxByEnseignant(@PathVariable Long enseignantId) {
        return voeuService.getVoeuxByEnseignant(enseignantId);
    }

    @DeleteMapping("/pedagogie/voeux/{id}")
    public ResponseEntity<ApiResponse> deleteVoeu(@PathVariable Long id) {
        voeuService.deleteVoeu(id);
        return ResponseEntity.ok(new ApiResponse(true, "Vœu supprimé"));
    }

    // --- REPARTITIONS ---
    @GetMapping("/pedagogie/repartitions")
    public List<Repartition> getAllRepartitions() {
        return repartitionService.getAllRepartitions();
    }

    @PostMapping("/pedagogie/repartitions")
    public ResponseEntity<Repartition> createRepartition(@RequestBody Repartition repartition) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repartitionService.createRepartition(repartition));
    }

    @GetMapping("/pedagogie/repartitions/enseignant/{enseignantId}")
    public List<Repartition> getRepartitionByEnseignant(@PathVariable Long enseignantId) {
        return repartitionService.getByEnseignant(enseignantId);
    }

    @PutMapping("/pedagogie/repartitions/{id}")
    public ResponseEntity<Repartition> updateRepartition(@PathVariable Long id, @RequestBody Repartition repartition) {
        return ResponseEntity.ok(repartitionService.updateRepartition(id, repartition));
    }

    @DeleteMapping("/pedagogie/repartitions/{id}")
    public ResponseEntity<ApiResponse> deleteRepartition(@PathVariable Long id) {
        repartitionService.deleteRepartition(id);
        return ResponseEntity.ok(new ApiResponse(true, "Répartition supprimée"));
    }
}
