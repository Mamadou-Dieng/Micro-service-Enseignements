package com.uasz.infrastructure.controller;

import com.uasz.infrastructure.model.Batiment;
import com.uasz.infrastructure.model.Salle;
import com.uasz.infrastructure.service.BatimentService;
import com.uasz.infrastructure.service.SalleService;
import com.uasz.infrastructure.util.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Infrastructure", description = "API de gestion des bâtiments et des salles")
public class MainController {

    private final BatimentService batimentService;
    private final SalleService salleService;

    // --- Endpoints Bâtiments ---

    @GetMapping("/infrastructure/batiments")
    public ResponseEntity<List<Batiment>> getAllBatiments() {
        return ResponseEntity.ok(batimentService.findAll());
    }

    @GetMapping("/infrastructure/batiments/{id}")
    public ResponseEntity<Batiment> getBatimentById(@PathVariable Long id) {
        return batimentService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/infrastructure/batiments")
    public ResponseEntity<Batiment> createBatiment(@RequestBody Batiment batiment) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(batimentService.saveOrUpdate(batiment));
    }

    @PutMapping("/infrastructure/batiments/{id}")
    public ResponseEntity<Batiment> updateBatiment(@PathVariable Long id, @RequestBody Batiment batiment) {
        batiment.setId(id);
        return ResponseEntity.ok(batimentService.saveOrUpdate(batiment));
    }

    @DeleteMapping("/infrastructure/batiments/{id}")
    public ResponseEntity<ApiResponse> deleteBatiment(@PathVariable Long id) {
        batimentService.deleteById(id);
        return ResponseEntity.ok(new ApiResponse(true, "Bâtiment supprimé avec succès"));
    }

    @GetMapping("/infrastructure/batiments/recherche")
    public ResponseEntity<List<Batiment>> searchBatiments(@RequestParam String q) {
        return ResponseEntity.ok(batimentService.searchByNom(q));
    }

    // --- Endpoints Salles ---

    @GetMapping("/infrastructure/salles")
    public ResponseEntity<List<Salle>> getAllSalles() {
        return ResponseEntity.ok(salleService.findAll());
    }

    @GetMapping("/infrastructure/salles/{id}")
    public ResponseEntity<Salle> getSalleById(@PathVariable Long id) {
        return salleService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/infrastructure/salles")
    public ResponseEntity<Salle> createSalle(@RequestBody Salle salle) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(salleService.saveOrUpdate(salle));
    }

    @PutMapping("/infrastructure/salles/{id}")
    public ResponseEntity<Salle> updateSalle(@PathVariable Long id, @RequestBody Salle salle) {
        salle.setId(id);
        return ResponseEntity.ok(salleService.saveOrUpdate(salle));
    }

    @DeleteMapping("/infrastructure/salles/{id}")
    public ResponseEntity<ApiResponse> deleteSalle(@PathVariable Long id) {
        salleService.deleteById(id);
        return ResponseEntity.ok(new ApiResponse(true, "Salle supprimée avec succès"));
    }

    @GetMapping("/infrastructure/salles/recherche")
    public ResponseEntity<List<Salle>> searchSalles(@RequestParam String q) {
        return ResponseEntity.ok(salleService.searchByNumero(q));
    }
}
