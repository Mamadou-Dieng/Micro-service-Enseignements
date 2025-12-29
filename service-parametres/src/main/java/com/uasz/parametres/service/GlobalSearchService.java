package com.uasz.parametres.service;

import com.uasz.parametres.client.EnseignantClient;
import com.uasz.parametres.client.InfrastructureClient;
import com.uasz.parametres.util.SearchResultDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GlobalSearchService {

    private final EnseignantClient enseignantClient;
    private final InfrastructureClient infrastructureClient;
    private final ClasseService classeService;
    private final EcService ecService;
    private final UeService ueService;

    public List<SearchResultDTO> search(String q) {
        if (q == null || q.trim().length() < 2) {
            return new ArrayList<>();
        }

        List<SearchResultDTO> results = new ArrayList<>();

        // Search Teachers
        try {
            List<Map<String, Object>> enseignants = enseignantClient.searchEnseignants(q);
            results.addAll(enseignants.stream().map(e -> new SearchResultDTO(
                    e.get("id").toString(),
                    "ENSEIGNANT",
                    e.get("prenom") + " " + e.get("nom"),
                    e.get("specialite") != null ? e.get("specialite").toString() : "",
                    "/enseignants")).collect(Collectors.toList()));
        } catch (Exception e) {
            // Log error but continue
            System.err.println("Error searching enseignants: " + e.getMessage());
        }

        // Search Buildings
        try {
            List<Map<String, Object>> batiments = infrastructureClient.searchBatiments(q);
            results.addAll(batiments.stream().map(b -> new SearchResultDTO(
                    b.get("id").toString(),
                    "BATIMENT",
                    b.get("nom").toString(),
                    "",
                    "/infrastructure/batiments")).collect(Collectors.toList()));
        } catch (Exception e) {
            System.err.println("Error searching batiments: " + e.getMessage());
        }

        // Search Rooms
        try {
            List<Map<String, Object>> salles = infrastructureClient.searchSalles(q);
            results.addAll(salles.stream().map(s -> new SearchResultDTO(
                    s.get("id").toString(),
                    "SALLE",
                    s.get("numero").toString(),
                    "Capacité: " + s.get("capacite"),
                    "/infrastructure/salles")).collect(Collectors.toList()));
        } catch (Exception e) {
            System.err.println("Error searching salles: " + e.getMessage());
        }

        // Search Classes (Local)
        try {
            results.addAll(classeService.searchByCriteria(q, null, null, null).stream().map(c -> new SearchResultDTO(
                    c.getId().toString(),
                    "CLASSE",
                    c.getNom(),
                    c.getFormation() != null ? c.getFormation().getNom() : "",
                    "/parametres/classes")).collect(Collectors.toList()));
        } catch (Exception e) {
            System.err.println("Error searching classes: " + e.getMessage());
        }

        // Search ECs (Local)
        try {
            results.addAll(ecService.searchByCriteria(q, null).stream().map(ec -> new SearchResultDTO(
                    ec.getId().toString(),
                    "EC",
                    ec.getNom(),
                    ec.getCode(),
                    "/parametres/ecs")).collect(Collectors.toList()));
        } catch (Exception e) {
            System.err.println("Error searching ecs: " + e.getMessage());
        }

        return results;
    }
}
