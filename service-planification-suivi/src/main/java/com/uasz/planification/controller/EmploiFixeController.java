package com.uasz.planification.controller;

import com.uasz.planification.model.Creneau;
import com.uasz.planification.model.Seance;
import com.uasz.planification.service.EmploiFixeService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/planification/emploi-fixe")
@RequiredArgsConstructor
public class EmploiFixeController {

    private final EmploiFixeService emploiFixeService;

    @PostMapping
    public ResponseEntity<Creneau> ajouterCreneau(@RequestBody Creneau creneau) {
        return ResponseEntity.ok(emploiFixeService.ajouterCreneau(creneau));
    }

    @GetMapping("/classe/{classeId}")
    public ResponseEntity<List<Creneau>> getEmploiClasse(
            @PathVariable Long classeId,
            @RequestParam(required = false) Long semestreId) {
        return ResponseEntity.ok(emploiFixeService.getEmploiFixeClasse(classeId, semestreId));
    }

    @GetMapping("/enseignant/{enseignantId}")
    public ResponseEntity<List<Creneau>> getEmploiEnseignant(@PathVariable Long enseignantId) {
        return ResponseEntity.ok(emploiFixeService.getEmploiFixeEnseignant(enseignantId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerCreneau(@PathVariable Long id) {
        emploiFixeService.supprimerCreneau(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/generer/{classeId}")
    public ResponseEntity<List<Seance>> genererPlanning(
            @PathVariable Long classeId,
            @RequestParam Long semestreId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate debut,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fin) {
        return ResponseEntity.ok(emploiFixeService.genererEmploiDuTemps(classeId, semestreId, debut, fin));
    }
}
