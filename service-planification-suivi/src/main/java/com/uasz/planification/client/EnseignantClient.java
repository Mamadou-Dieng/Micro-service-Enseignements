package com.uasz.planification.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "service-enseignants", path = "/api/enseignants")
public interface EnseignantClient {

    @PutMapping("/vacataires/{id}/ajouter-heures")
    void ajouterHeuresVacataire(@PathVariable("id") Long id, @RequestParam("heures") Double heures);
}
